import Phaser from 'phaser';
import { GAME_CONFIG, WEAPONS } from '../config/index.js';
import { CHARACTERS} from '../config/index.js';
import { TalentSystem } from '../systems/TalentSystem.js';
import { audioManager } from '../audio/index.js';
/**
 * 玩家类 - 控制玩家飞机
 */
export class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, characterId = 'player') {
    // 【角色图片】尝试使用角色图片（portrait），如果不存在则使用后备纹理
    const portraitKey = `portrait_${characterId}`;
    const fallbackKey = `player_${characterId}`;
    // 优先级：角色图片 > 后备代码生成纹理 > 默认纹理
    const textureKey = scene.textures.exists(portraitKey)
      ? portraitKey
      : (scene.textures.exists(fallbackKey) ? fallbackKey : 'player');
    super(scene, x, y, textureKey);

    console.log(`【Player纹理】使用纹理: ${textureKey} (角色ID: ${characterId})`);

    // 添加到场景和物理系统
    scene.add.existing(this);
    scene.physics.add.existing(this);

    // 【阶段4】初始化角色属性
    this.characterId = characterId;
    this.characterConfig = CHARACTERS[characterId] || CHARACTERS.player;
    this.initCharacter();

    // 武器和道具
    this.weapons = [];  // 武器数组（支持多武器叠加）
    this.maxWeapons = GAME_CONFIG.player.maxWeapons;  // 武器容量上限
    this.activeItems = [];
    this.maxItems = GAME_CONFIG.player.maxItems;  // 道具容量上限

    // 特殊效果
    this.hasShield = false;
    this.shieldCharges = 0;
    this.hasVampirism = false;
    this.vampirismHealAmount = 0;

    // 特殊武器效果（减速带）
    this.slowFieldWeapon = null;  // 减速带武器配置
    this.slowFieldVisual = null;  // 减速带视觉效果

    // 射击计时器
    this.lastFireTime = 0;

    // 【修复】无敌时间系统（2秒无敌时间）
    this.invincibleTimer = 0;  // 无敌时间计时器（毫秒）
    this.isInvincible = false;  // 是否处于无敌状态
    this.INVINCIBLE_DURATION = 2000;  // 无敌时间：2000ms = 2秒

    // 设置物理属性
    this.setCollideWorldBounds(true);

    // 【修复】从配置读取显示尺寸
    const displaySize = this.characterConfig.displaySize || { width: 60, height: 60 };
    this.setDisplaySize(displaySize.width, displaySize.height);

    // 【修复碰撞体】根据纹理缩放比例动态计算碰撞体尺寸
    const hitbox = this.characterConfig.hitbox || { width: 40, height: 50 };

    // 获取当前纹理的原始尺寸（添加防御性检查）
    const textureObj = this.texture;
    if (!textureObj || !textureObj.source || textureObj.source.length === 0) {
      console.warn(`【Player警告】纹理未加载或无效，使用默认碰撞体尺寸`);
      this.body.setSize(hitbox.width, hitbox.height);
    } else {
      const source = textureObj.source[0];

      // 计算纹理缩放比例
      const scaleX = displaySize.width / source.width;
      const scaleY = displaySize.height / source.height;

      // 计算碰撞体在纹理坐标系中的尺寸（让屏幕上的碰撞体等于配置的hitbox）
      const hitboxWidthInTexture = hitbox.width / scaleX;
      const hitboxHeightInTexture = hitbox.height / scaleY;

      // 碰撞体尺寸不能超过原始纹理尺寸
      const finalHitboxWidth = Math.min(hitboxWidthInTexture, source.width);
      const finalHitboxHeight = Math.min(hitboxHeightInTexture, source.height);

      // 设置碰撞体尺寸（纹理坐标系）
      this.body.setSize(finalHitboxWidth, finalHitboxHeight);

      // 【调试】检查玩家碰撞体修复后的数据
      console.log(`【Player调试】角色类型: ${characterId}`);
      console.log(`  原始纹理尺寸: ${source.width}×${source.height}`);
      console.log(`  配置碰撞体: ${hitbox.width}×${hitbox.height}`);
      console.log(`  配置显示尺寸: ${displaySize.width}×${displaySize.height}`);
      console.log(`  纹理缩放比例: ${scaleX.toFixed(4)}×${scaleY.toFixed(4)}`);
      console.log(`  计算碰撞体（纹理坐标系）: ${finalHitboxWidth.toFixed(1)}×${finalHitboxHeight.toFixed(1)}`);
      console.log(`  碰撞体偏移: (${this.body.offset.x.toFixed(1)}, ${this.body.offset.y.toFixed(1)})`);

      // 验证屏幕上的碰撞体尺寸
      const screenHitboxWidth = (this.body.width / source.width) * this.displayWidth;
      const screenHitboxHeight = (this.body.height / source.height) * this.displayHeight;
      console.log(`  碰撞体在屏幕上的实际尺寸: ${screenHitboxWidth.toFixed(1)}×${screenHitboxHeight.toFixed(1)} ✅`);
    }

    this.setDepth(10); // 确保玩家在最上层

    // 初始位置
    this.setX(x);
    this.setY(y);

    // 【阶段4】添加初始武器（从角色配置读取）
    this.applyWeapon(WEAPONS[this.characterConfig.initialWeapon]);
    console.log(`【角色初始化】${this.characterConfig.name}，初始武器: ${WEAPONS[this.characterConfig.initialWeapon].name}`);

    // 受伤闪烁效果
    this.isHurt = false;
    this.hurtTimer = 0;

    // 预创建护盾视觉效果（初始隐藏）
    this.shieldVisual = this.scene.add.circle(x, y, 80, 0x00cec9, 0.3);
    this.shieldVisual.setStrokeStyle(2, 0x00cec9);
    this.shieldVisual.setVisible(false);
    this.shieldVisual.setDepth(9);
  }

  /**
   * 【阶段4】初始化角色属性
   */
  initCharacter() {
    const config = this.characterConfig;

    // 基础属性
    this.maxHealth = config.maxHealth;
    this.health = this.maxHealth;
    this.speed = config.speed;

    // 倍率属性
    this.damageMultiplier = config.damageMultiplier || 1.0;
    this.fireRateMultiplier = config.fireRateMultiplier || 1.0;
    this.bulletCount = config.bulletCount || 1;

    // 初始化天赋系统
    if (config.talent) {
      this.talentSystem = new TalentSystem(this.scene, this, config.talent);
      console.log(`【天赋系统】已加载: ${config.talent.name}`);
    } else {
      this.talentSystem = null;
    }

    console.log(`【角色初始化】${config.name}: HP=${this.maxHealth}, 速度=${this.speed}, 伤害倍率=${this.damageMultiplier}`);
  }

  /**
   * 【阶段4】使用天赋
   * @returns {boolean}
   */
  useTalent() {
    if (this.talentSystem) {
      return this.talentSystem.use();
    }
    console.log('【天赋】当前角色没有天赋');
    return false;
  }

  /**
   * 更新玩家状态
   * @param {number} time - 当前时间
   * @param {number} delta - 时间增量
   * @param {InputSystem} input - 输入系统
   */
  update(time, delta, input) {
    // 处理移动
    this.handleMovement(input);

    // 自动射击
    this.handleShooting(time);

    // 处理受伤状态
    this.handleHurtState(delta);

    // 【修复】处理无敌时间状态
    this.handleInvincibleState(delta);

    // 更新特殊武器效果（如减速带）
    this.updateSpecialWeapons();

    // 更新碰撞冷却时间
    if (this.collisionCooldown > 0) {
      this.collisionCooldown -= delta;
    }

    // 更新护盾位置（如果有护盾）
    if (this.shieldVisual && this.shieldVisual.visible) {
      this.shieldVisual.setPosition(this.x, this.y);
    }
  }

  /**
   * 处理玩家移动
   * @param {InputSystem} input - 输入系统
   */
  handleMovement(input) {
    // 停止当前移动
    this.setVelocity(0, 0);

    // 根据输入设置速度
    if (input.isUp()) {
      this.setVelocityY(-this.speed);
    }
    if (input.isDown()) {
      this.setVelocityY(this.speed);
    }
    if (input.isLeft()) {
      this.setVelocityX(-this.speed);
    }
    if (input.isRight()) {
      this.setVelocityX(this.speed);
    }

    // 限制在屏幕范围内
    this.x = Phaser.Math.Clamp(this.x, 50, this.scene.game.config.width - 50);
    this.y = Phaser.Math.Clamp(this.y, 50, this.scene.game.config.height - 110);
  }

  /**
   * 处理射击逻辑（叠加式攻击）
   * @param {number} time - 当前时间
   */
  handleShooting(time) {
    // 遍历所有武器，每个武器独立射击
    this.weapons.forEach(weapon => {
      // 【BUG修复】跳过特殊武器（如减速带），fireRate=0表示不参与射击逻辑
      if (weapon.fireRate === 0) {
        return;  // 不执行射击逻辑
      }

      // 为每个武器初始化计时器（如果不存在）
      if (!weapon.lastFireTime) {
        weapon.lastFireTime = 0;
      }

      // 应用攻速倍率：武器基础间隔 × 玩家倍率
      // 注意：fireRateMultiplier越小，射击越快（间隔越短）
      const actualFireRate = weapon.fireRate * this.fireRateMultiplier;

      // 检查该武器的实际射击间隔
      if (time - weapon.lastFireTime >= actualFireRate) {
        this.shootWithWeapon(weapon);
        weapon.lastFireTime = time;
      }
    });

    // 调试日志：当前武器数量
    // if (this.weapons.length > 0) {
    //   console.log(`当前武器数量: ${this.weapons.length}/${this.maxWeapons}`);
    // }
  }

  /**
   * 使用武器射击
   * @param {Object} weapon - 武器配置
   */
  shootWithWeapon(weapon) {
    // 播放射击音效
    audioManager.playShoot();

    // 【BUG修复】子弹数量：从Player读取（只影响基础武器和追踪导弹）
    let bulletCount = 1;
    if (weapon.id === 'basic' || weapon.id === 'missile') {
      bulletCount = this.bulletCount;
      //console.log(`【子弹数量调试】武器: ${weapon.name}, ID: ${weapon.id}, Player.bulletCount: ${this.bulletCount}`);
    } else if (weapon.bulletCount) {
      bulletCount = weapon.bulletCount;
    }

    //console.log(`【射击】${weapon.name}: 发射${bulletCount}颗子弹`);

    const spread = weapon.bulletSpread || 0;
    const isHoming = weapon.homing || false;  // 判断是否追踪导弹

    // 应用伤害倍率：武器基础伤害 × 玩家倍率
    const finalDamage = weapon.damage * this.damageMultiplier;

    for (let i = 0; i < bulletCount; i++) {
      const bullet = this.scene.playerBullets.get();

      // 【调试】子弹池状态监控
      if (!bullet) {
        const poolSize = this.scene.playerBullets.maxSize;
        const activeCount = this.scene.playerBullets.getTotalUsed();
        //console.warn(`子弹池耗尽！池大小: ${poolSize}, 已使用: ${activeCount}`);
      }

      if (bullet) {
        // 所有武器：位置偏移（并排发射），与Y轴平行
        let angleOffset = 0;
        let positionOffsetX = 0;

        if (bulletCount > 1) {
          const spacing = 30;  // 子弹间距（像素）
          
          if (isHoming) {
            // 追踪导弹：使用位置偏移（x轴），多发子弹并排发射
            positionOffsetX = (i - (bulletCount - 1) / 2) * spacing;
            angleOffset = 10;  // 不使用角度偏移
          } else {
            // 基础武器：使用角度偏移（扇形发射）
            positionOffsetX = (i - (bulletCount - 1) / 2) * spacing;
            angleOffset = 0;
          }
        }

        const angleRad = Phaser.Math.DegToRad(angleOffset);
        const speedX = Math.sin(angleRad) * weapon.bulletSpeed;
        const speedY = -Math.cos(angleRad) * weapon.bulletSpeed;

        const options = {
          bulletType: weapon.bulletType,
          pierceCount: this.getPierceCount(),
          homing: isHoming, // 追踪属性
        };

        bullet.fire(
          this.x + positionOffsetX,  // 应用位置偏移
          this.y - 30,
          speedX,
          speedY,
          finalDamage, // 使用计算后的最终伤害
          true,
          options
        );
      }
    }
  }

  /**
   * 获取穿透次数（从道具）
   */
  getPierceCount() {
    const piercingItem = this.activeItems.find(item => item.effect.type === 'piercing');
    return piercingItem ? piercingItem.effect.pierceCount : 0;
  }

  /**
   * 玩家受伤
   * @param {number} damage - 伤害值
   */
  takeDamage(damage) {
    // 如果有护盾，抵挡伤害
    if (this.hasShield && this.shieldCharges > 0) {
      audioManager.playShield(); // 播放护盾音效
      this.shieldCharges--;
      this.updateShieldVisual();
      // 护盾抵挡，不扣血
      return;
    }

    // 播放受伤音效
    audioManager.playHurt();

    // 扣除生命值
    this.health -= damage;
    this.health = Math.max(0, this.health);

    // 触发受伤视觉效果
    this.onHurt();

    // 更新HUD
    if (this.scene.hud) {
      this.scene.hud.updateHealth(this.health, this.maxHealth);
    }

    // 检查死亡
    if (this.health <= 0) {
      this.onDeath();
    }
  }

  /**
   * 受伤时的视觉效果（只触发一次震动）
   */
  onHurt() {
    // 【修复】受伤时启动无敌时间
    this.isInvincible = true;
    this.invincibleTimer = this.INVINCIBLE_DURATION;

    // 屏幕震动效果（只触发一次）
    this.scene.cameras.main.shake(100, 0.01);
  }

  /**
   * 处理无敌时间状态（2秒无敌时间，持续闪烁）
   * @param {number} delta - 时间增量
   */
  handleInvincibleState(delta) {
    if (this.isInvincible) {
      this.invincibleTimer -= delta;

      // 无敌时间内持续闪烁（每100ms切换一次透明度）
      this.setAlpha(Math.floor(this.invincibleTimer / 100) % 2 === 0 ? 0.5 : 1);

      // 无敌时间结束
      if (this.invincibleTimer <= 0) {
        this.isInvincible = false;
        this.setAlpha(1);  // 恢复正常透明度
      }
    }
  }

  /**
   * 处理受伤状态更新（已弃用，使用无敌时间代替）
   * @param {number} delta - 时间增量
   */
  handleHurtState(delta) {
    // 【修复】受伤状态已被无敌时间系统替代
    // 保留此方法以避免报错，但不再执行逻辑
  }

  /**
   * 玩家死亡
   */
  onDeath() {
    // 触发游戏结束
    this.scene.onPlayerDeath();
  }

  /**
   * 应用升级（武器或道具）
   * @param {Object} upgrade - 升级配置
   */
  applyUpgrade(upgrade) {
    if (upgrade.type === 'weapon') {
      this.applyWeapon(upgrade);
    } else if (upgrade.type === 'stat_boost') {
      this.applyStatBoost(upgrade);
    } else if (upgrade.type === 'special') {
      this.applySpecialItem(upgrade);
    }
  }

  /**
   * 应用武器（添加到武器数组，检查容量，处理升级）
   * @param {Object} weapon - 武器配置
   * @returns {boolean} 是否成功添加/升级武器
   */
  applyWeapon(weapon) {
    // 【BUG修复】检查武器是否已存在
    const existingWeapon = this.weapons.find(w => w.id === weapon.id);

    if (existingWeapon) {
      // 武器已存在：升级武器属性
      console.log(`升级武器: ${weapon.name} (已存在)`, {
        oldRadius: existingWeapon.radius,
        newRadius: weapon.radius,
        oldSlowFactor: existingWeapon.slowFactor,
        newSlowFactor: weapon.slowFactor,
      });

      // 注意：属性升级由UpgradeSystem.applyLevelScaling处理，这里只更新引用
      // 更新existingWeapon的属性（UpgradeSystem会传递缩放后的weapon配置）
      Object.assign(existingWeapon, weapon);

      console.log(`武器升级成功: ${weapon.name}`, existingWeapon);
      return true;
    }

    // 武器不存在：检查容量并添加
    if (this.weapons.length >= this.maxWeapons) {
      console.warn(`武器数量已达上限(${this.maxWeapons})，无法添加新武器`);
      return false;
    }

    // 添加武器到数组
    this.weapons.push(weapon);

    // 初始化武器的射击计时器
    weapon.lastFireTime = 0;

    // 【特殊武器处理】检测减速带
    if (weapon.id === 'slow_field') {
      this.activateSlowField(weapon);
    }

    // 调试日志：当前武器数组
    console.log(`添加武器成功: ${weapon.name}`, this.weapons.map(w => w.name));

    return true;
  }

  /**
   * 应用属性增强
   * @param {Object} item - 道具配置
   */
  applyStatBoost(item) {
    // 【BUG修复】检查道具是否已存在
    const existingItem = this.activeItems.find(i => i.id === item.id);

    if (existingItem) {
      // 道具已存在：升级属性
      console.log(`升级属性道具: ${item.name} (已存在)`);
      Object.assign(existingItem, item);
    } else {
      // 【BUG修复】检查道具容量（新道具才需要检查）
      if (this.activeItems.length >= this.maxItems) {
        console.warn(`道具数量已达上限(${this.maxItems})，无法添加新道具`);
        return false;
      }

      // 道具不存在：添加到数组
      this.activeItems.push(item);
      console.log(`添加属性道具成功: ${item.name}`);
    }

    const { stat, value, operation, alsoHeal } = item.effect;

    // 【BUG修复】处理不同的操作类型
    if (operation === 'add') {
      this[stat] += value;
    } else if (operation === 'multiply') {
      this[stat] *= (1 + value);  // 乘法操作：speed *= 1.25
    }

    // 【数值调整】射速下限保护：fireRateMultiplier最小为0.2（最快5倍射速）
    if (stat === 'fireRateMultiplier') {
      this.fireRateMultiplier = Math.max(0.2, this.fireRateMultiplier);
      console.log(`【射速下限保护】fireRateMultiplier: ${this.fireRateMultiplier.toFixed(2)}`);
    }

    // 【数值调整】子弹数量上限保护：最多3颗
    if (stat === 'bulletCount') {
      this.bulletCount = Math.min(3, this.bulletCount);
      console.log(`【子弹数量上限保护】bulletCount: ${this.bulletCount}`);
    }

    // 如果是生命值增加，同时恢复生命
    if (alsoHeal && stat === 'maxHealth') {
      this.health = Math.min(this.health + value, this.maxHealth);
    }

    // 调试日志：显示属性变化
    console.log(`${stat}变化: ${operation === 'multiply' ? '×' : '+'}${value}, 当前值: ${this[stat]}`);
    console.log(`当前道具数量: ${this.activeItems.length}/${this.maxItems}`);

    // 更新HUD
    if (this.scene.hud) {
      this.scene.hud.updateHealth(this.health, this.maxHealth);
    }
  }

  /**
   * 应用特殊道具
   * @param {Object} item - 道具配置
   */
  applySpecialItem(item) {
    // 【BUG修复】检查道具是否已存在
    const existingItem = this.activeItems.find(i => i.id === item.id);

    if (existingItem) {
      // 道具已存在：更新属性（累加）
      console.log(`升级特殊道具: ${item.name} (已存在)`);
      
      // 更新属性（UpgradeSystem.applyLevelScaling会传递缩放后的item配置）
      if (item.effect.type === 'vampirism') {
        this.vampirismHealAmount = item.effect.healAmount;
      } else if (item.effect.type === 'shield') {
        this.shieldCharges += item.effect.charges;
      }
      
      // 更新activeItems数组中的道具配置
      Object.assign(existingItem, item);
      
      console.log(`特殊道具升级成功: ${item.name}`, existingItem);
      return;
    }

    // 【BUG修复】检查道具容量
    if (this.activeItems.length >= this.maxItems) {
      console.warn(`道具数量已达上限(${this.maxItems})，无法添加新道具`);
      return false;
    }

    // 道具不存在：添加到数组
    this.activeItems.push(item);

    if (item.effect.type === 'shield') {
      this.hasShield = true;
      this.shieldCharges += item.effect.charges;
      this.updateShieldVisual();
    } else if (item.effect.type === 'vampirism') {
      this.hasVampirism = true;
      this.vampirismHealAmount = item.effect.healAmount;
    }
    
    console.log(`添加特殊道具成功: ${item.name}`);
  }

  /**
   * 更新护盾视觉效果
   */
  updateShieldVisual() {
    // 如果有护盾，显示护盾光环
    if (this.hasShield && this.shieldCharges > 0) {
      // 护盾已预先创建，只需设置位置和显示
      this.shieldVisual.setPosition(this.x, this.y);
      this.shieldVisual.setVisible(true);
    } else {
      // 没有护盾，隐藏护盾视觉效果
      this.shieldVisual.setVisible(false);
    }
  }

  /**
   * 激活减速带效果
   * @param {Object} weapon - 减速带武器配置
   */
  activateSlowField(weapon) {
    this.slowFieldWeapon = weapon;

    // 创建减速带视觉效果（蓝色半透明圆形）
    this.slowFieldVisual = this.scene.add.circle(
      this.x,
      this.y,
      weapon.radius,
      0x74b9ff,
      0.2
    );
    this.slowFieldVisual.setDepth(8);  // 在玩家下方

    console.log(`减速带已激活，半径: ${weapon.radius}，减速比例: ${weapon.slowFactor}`);
  }

  /**
   * 更新特殊武器效果（如减速带）
   */
  updateSpecialWeapons() {
    // 更新减速带位置和效果
    if (this.slowFieldWeapon && this.slowFieldVisual) {
      // 更新视觉效果位置
      this.slowFieldVisual.setPosition(this.x, this.y);

      // 【BUG修复】更新视觉效果半径（升级后同步显示）
      this.slowFieldVisual.setRadius(this.slowFieldWeapon.radius);

      // 检测范围内的敌人并应用减速
      const enemies = this.scene.enemies.getChildren().filter(e => e.active);
      enemies.forEach(enemy => {
        const distance = Phaser.Math.Distance.Between(
          this.x, this.y,
          enemy.x, enemy.y
        );

        if (distance <= this.slowFieldWeapon.radius) {
          // 在范围内：应用减速（如果尚未减速）
          if (!enemy.isSlowed) {
            enemy.originalSpeed = enemy.speed;
            enemy.speed *= this.slowFieldWeapon.slowFactor;
            enemy.isSlowed = true;
            enemy.setTint(0x74b9ff);  // 蓝色染色表示减速
          }
        } else {
          // 离开范围：恢复速度
          if (enemy.isSlowed && enemy.originalSpeed) {
            enemy.speed = enemy.originalSpeed;
            enemy.isSlowed = false;
            enemy.setTint(enemy.config.color);  // 恢复原色
          }
        }
      });

      // 【BUG修复】检测范围内的敌人子弹并应用减速
      const enemyBullets = this.scene.enemyBullets.getChildren().filter(b => b.active);
      enemyBullets.forEach(bullet => {
        const distance = Phaser.Math.Distance.Between(
          this.x, this.y,
          bullet.x, bullet.y
        );

        if (distance <= this.slowFieldWeapon.radius) {
          // 在范围内：应用减速（如果尚未减速）
          if (!bullet.isSlowed) {
            // 保存原始速度向量
            bullet.originalVelocityX = bullet.body.velocity.x;
            bullet.originalVelocityY = bullet.body.velocity.y;
            // 减速（保持方向，减少速度）
            bullet.setVelocity(
              bullet.body.velocity.x * this.slowFieldWeapon.slowFactor,
              bullet.body.velocity.y * this.slowFieldWeapon.slowFactor
            );
            bullet.isSlowed = true;
            bullet.setTint(0x74b9ff);  // 蓝色染色表示减速
          }
        } else {
          // 离开范围：恢复速度
          if (bullet.isSlowed && bullet.originalVelocityX !== undefined) {
            bullet.setVelocity(bullet.originalVelocityX, bullet.originalVelocityY);
            bullet.isSlowed = false;
            bullet.setTint(0xff6b6b);  // 恢复红色
          }
        }
      });
    }
  }

  /**
   * 击杀敌人后的回调（处理吸血等效果）
   */
  onEnemyKilled() {
    if (this.hasVampirism) {
      this.health = Math.min(this.health + this.vampirismHealAmount, this.maxHealth);
      // 更新HUD
      if (this.scene.hud) {
        this.scene.hud.updateHealth(this.health, this.maxHealth);
      }
    }
  }

  /**
   * 【调试】打印玩家当前属性状态
   */
  printPlayerStatus() {
    console.log('========== 玩家属性状态 ==========');
    console.log(`生命: ${this.health}/${this.maxHealth}`);
    console.log(`速度: ${this.speed}`);
    console.log(`伤害倍率: ${this.damageMultiplier.toFixed(2)}`);
    console.log(`攻速倍率: ${this.fireRateMultiplier.toFixed(2)}`);
    console.log(`子弹数量: ${this.bulletCount}`);
    
    if (this.hasVampirism) {
      console.log(`吸血量: ${this.vampirismHealAmount}`);
    }
    
    console.log('---------- 武器列表 ----------');
    this.weapons.forEach((weapon, index) => {
      const finalDamage = weapon.damage * this.damageMultiplier;
      const finalFireRate = weapon.fireRate * this.fireRateMultiplier;
      console.log(`${index + 1}. ${weapon.name}:`);
      console.log(`   基础伤害: ${weapon.damage}, 最终伤害: ${finalDamage.toFixed(1)}`);
      console.log(`   基础射速: ${weapon.fireRate}ms, 最终射速: ${finalFireRate.toFixed(0)}ms`);
    });
    console.log('================================');
  }

  /**
   * 重置玩家状态（用于重新开始游戏）
   */
  reset() {
    this.health = this.maxHealth;
    this.speed = CHARACTERS.player.speed;

    // 重置倍率属性为初始值
    this.damageMultiplier = CHARACTERS.player.damageMultiplier;
    this.fireRateMultiplier = CHARACTERS.player.fireRateMultiplier;

    // 【BUG修复】重置子弹数量
    this.bulletCount = 1;

    this.weapons = [];  // 重置武器数组
    this.activeItems = [];
    this.hasShield = false;
    this.shieldCharges = 0;
    this.hasVampirism = false;
    this.vampirismHealAmount = 0;
    this.isHurt = false;

    // 清理减速带效果
    this.slowFieldWeapon = null;
    if (this.slowFieldVisual) {
      this.slowFieldVisual.destroy();
      this.slowFieldVisual = null;
    }

    if (this.shieldVisual) {
      this.shieldVisual.destroy();
      this.shieldVisual = null;
    }

    // 重置位置到屏幕中心下方
    this.setPosition(
      this.scene.game.config.width / 2,
      this.scene.game.config.height - 100
    );
  }
}