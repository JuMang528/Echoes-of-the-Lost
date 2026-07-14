import Phaser from 'phaser';
import { ENEMIES, MOVEMENT_PATTERNS, SHOOT_PATTERNS } from '../config/index.js';
import { MathUtils } from '../utils/index.js';

/**
 * 敌人基类
 */
export class Enemy extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, type = 'SMALL') {
    // 【修改】尝试使用敌人图片（portrait），如果不存在则使用后备纹理
    const portraitKey = `portrait_${type}`;
    const fallbackKey = 'enemy';
    // 优先级：敌人图片 > 后备代码生成纹理
    const texture = scene.textures.exists(portraitKey) ? portraitKey : fallbackKey;
    super(scene, x, y, texture);

    // console.log(`【Enemy纹理】使用纹理: ${texture} (敌人类型: ${type})`);

    // 添加到场景和物理系统
    scene.add.existing(this);
    scene.physics.add.existing(this);

    // 初始化时设置为inactive状态（用于对象池）
    this.setActive(false);
    this.setVisible(false);

    // 敌人类型配置
    this.enemyType = type;
    this.config = ENEMIES[type];

    // 【调试】检查纹理尺寸（在配置定义之后）
    const textureObj = this.texture;
    const source = textureObj.source[0];
    console.log(`【Enemy调试】敌人类型: ${type}`);
    console.log(`  原始纹理尺寸: ${source.width}×${source.height}`);
    console.log(`  配置碰撞体: ${this.config.hitbox.width}×${this.config.hitbox.height}`);
    console.log(`  配置显示尺寸: ${this.config.displaySize.width}×${this.config.displaySize.height}`);

    // 初始化属性
    this.health = this.config.health;
    this.speed = this.config.speed;
    this.damage = this.config.damage;
    this.scoreValue = this.config.scoreValue;
    this.expValue = this.config.expValue;

    // 移动和射击模式
    this.movementPattern = this.config.movementPattern;
    this.shootPattern = this.config.shootPattern;
    this.startX = x; // 记录初始X位置（用于移动模式）

    // 射击计时器
    this.lastShootTime = 0;
    this.fireRate = this.config.fireRate || 2000;

    // 设置物理属性
    this.setCollideWorldBounds(false);

    // 【新增】从配置读取显示尺寸，默认使用原 width/height
    const displaySize = this.config.displaySize || { width: this.config.width, height: this.config.height };
    this.setDisplaySize(displaySize.width, displaySize.height);

    // 【修复碰撞体】根据纹理缩放比例动态计算碰撞体尺寸
    const hitbox = this.config.hitbox || { width: this.config.width, height: this.config.height };
    
    // 计算纹理缩放比例
    const scaleX = displaySize.width / source.width;   // 80 / 512 = 0.15625
    const scaleY = displaySize.height / source.height; // 80 / 512 = 0.15625
    
    // 计算碰撞体在纹理坐标系中的尺寸（让屏幕上的碰撞体等于配置的hitbox）
    const hitboxWidthInTexture = hitbox.width / scaleX;   // 80 / 0.15625 = 512
    const hitboxHeightInTexture = hitbox.height / scaleY; // 80 / 0.15625 = 512
    
    // 碰撞体尺寸不能超过原始纹理尺寸
    const finalHitboxWidth = Math.min(hitboxWidthInTexture, source.width);
    const finalHitboxHeight = Math.min(hitboxHeightInTexture, source.height);
    
    // 设置碰撞体尺寸（纹理坐标系）
    this.body.setSize(finalHitboxWidth, finalHitboxHeight);
    
    // 【调试】检查碰撞体修复后的数据
    console.log(`  纹理缩放比例: ${scaleX.toFixed(4)}×${scaleY.toFixed(4)}`);
    console.log(`  计算碰撞体（纹理坐标系）: ${finalHitboxWidth.toFixed(1)}×${finalHitboxHeight.toFixed(1)}`);
    console.log(`  碰撞体偏移: (${this.body.offset.x.toFixed(1)}, ${this.body.offset.y.toFixed(1)})`);
    
    // 验证屏幕上的碰撞体尺寸
    const screenHitboxWidth = (this.body.width / source.width) * this.displayWidth;
    const screenHitboxHeight = (this.body.height / source.height) * this.displayHeight;
    console.log(`  碰撞体在屏幕上的实际尺寸: ${screenHitboxWidth.toFixed(1)}×${screenHitboxHeight.toFixed(1)} ✅`);
    // 设置颜色（仅对后备纹理生效）
    if (!scene.textures.exists(portraitKey)) {
      this.setTint(this.config.color);
    }

    // 位置
    this.setPosition(x, y);
    this.setDepth(5);
  }

  /**
   * 更新敌人状态
   * @param {number} time - 当前时间
   * @param {number} delta - 时间增量
   */
  update(time, delta) {
    if (this.scene.isPaused) {
      return;
    }
    // 执行移动模式
    this.handleMovement(time, delta);

    // 执行射击模式
    this.handleShooting(time);

    // 检查是否离开屏幕
    if (this.y > this.scene.game.config.height + 50) {
      // 敌人离开屏幕，计入已处理但不计入击杀
      this.resolveWaveEnemy(false);
      this.deactivate();
    }
  }

  /**
   * 处理移动
   * @param {number} time - 当前时间
   * @param {number} delta - 时间增量
   */
  handleMovement(time, delta) {
    // 执行移动模式
    const pattern = MOVEMENT_PATTERNS[this.movementPattern];
    // 执行移动模式
    if (pattern) {
      pattern(this, time);
    }
  }

  /**
   * 处理射击
   * @param {number} time - 当前时间
   */
  handleShooting(time) {
    if (this.shootPattern !== 'none' && time - this.lastShootTime >= this.fireRate) {
      const pattern = SHOOT_PATTERNS[this.shootPattern];
      if (pattern) {
        pattern(this, this.scene);
      }
      this.lastShootTime = time;
    }
  }

  /**
   * 受到伤害
   * @param {number} damage - 伤害值
   */
  takeDamage(damage) {
    this.health -= damage;

    // 受伤闪烁效果
    this.setTint(0xffffff);
    this.scene.time.delayedCall(100, () => {
      // 【修改】恢复颜色：如果是图片，清除染色；如果是后备纹理，恢复配置颜色
      const portraitKey = `portrait_${this.enemyType}`;
      if (this.scene.textures.exists(portraitKey)) {
        this.clearTint();
      } else {
        this.setTint(this.config.color);
      }
    });

    if (this.health <= 0) {
      this.onDeath();
    }
  }

  /**
   * 死亡处理
   */
  onDeath() {
    // 触发爆炸效果
    this.scene.createExplosion(this.x, this.y);

    // 给玩家经验和分数
    this.scene.addScore(this.scoreValue);
    this.scene.addExp(this.expValue);

    // 通知玩家击杀（用于吸血等效果）
    if (this.scene.player) {
      this.scene.player.onEnemyKilled();
    }
    // 通知波次：这只敌人已被击杀
    this.resolveWaveEnemy(true);

    // 回收敌人
    this.deactivate();
  }

  /**
   * 处理波次计数
   * @param {boolean} wasKilled - 是否是被击杀（true）还是离开屏幕（false）
   */
  resolveWaveEnemy(wasKilled = true) {
    // 已经通知过波次系统，就不要重复通知
    if (this.hasResolvedWave) {
      return;
    }

    this.hasResolvedWave = true;

    if (this.scene.waveSystem) {
      // 如果是被击杀，计入击杀数和已处理数
      if (wasKilled) {
        this.scene.waveSystem.onEnemyKilled();
      } else {
        // 如果是离开屏幕，只计入已处理数
        this.scene.waveSystem.onEnemyRemoved();
      }
    }
}

  /**
   * 激活敌人（从对象池）
   * @param {string} type - 敌人类型
   */
  spawn(type = 'SMALL') {
    this.hasResolvedWave = false;
    this.enemyType = type;
    this.config = ENEMIES[type];

    // 重置属性
    this.health = this.config.health;
    this.speed = this.config.speed;
    this.damage = this.config.damage;
    this.scoreValue = this.config.scoreValue;
    this.expValue = this.config.expValue;
    this.movementPattern = this.config.movementPattern;
    this.shootPattern = this.config.shootPattern;
    this.fireRate = this.config.fireRate || 2000;

    // 【修改】重置外观：尝试使用敌人图片，否则使用后备纹理
    const portraitKey = `portrait_${type}`;
    if (this.scene.textures.exists(portraitKey)) {
      this.setTexture(portraitKey);
      this.clearTint();  // 清除染色，显示原图
    } else {
      this.setTexture('enemy');
      this.setTint(this.config.color);
    }

    // 【修复碰撞体】从配置读取显示尺寸
    const displaySize = this.config.displaySize || { width: this.config.width, height: this.config.height };
    this.setDisplaySize(displaySize.width, displaySize.height);

    // 【修复碰撞体】根据纹理缩放比例动态计算碰撞体尺寸
    const hitbox = this.config.hitbox || { width: this.config.width, height: this.config.height };
    
    // 获取当前纹理的原始尺寸
    const texture = this.texture;
    const source = texture.source[0];
    
    // 计算纹理缩放比例
    const scaleX = displaySize.width / source.width;
    const scaleY = displaySize.height / source.height;
    
    // 计算碰撞体在纹理坐标系中的尺寸
    const hitboxWidthInTexture = hitbox.width / scaleX;
    const hitboxHeightInTexture = hitbox.height / scaleY;
    
    // 碰撞体尺寸不能超过原始纹理尺寸
    const finalHitboxWidth = Math.min(hitboxWidthInTexture, source.width);
    const finalHitboxHeight = Math.min(hitboxHeightInTexture, source.height);
    
    // 设置碰撞体尺寸（纹理坐标系）
    this.body.setSize(finalHitboxWidth, finalHitboxHeight);
    

    // 设置初始位置
    const x = MathUtils.randomInt(100, this.scene.game.config.width - 100);
    const y = -50;
    this.setPosition(x, y);
    this.startX = x;

    this.setActive(true);
    this.setVisible(true);
    this.lastShootTime = 0;
  }

  /**
   * 回收敌人（到对象池）
   */
  deactivate() {
    this.setActive(false);
    this.setVisible(false);
    this.setVelocity(0, 0);
    this.setPosition(-100, -100);
  }

  /**
   * 重置敌人状态
   */
  reset(type = 'SMALL') {
    this.deactivate();
    this.spawn(type);
  }
}