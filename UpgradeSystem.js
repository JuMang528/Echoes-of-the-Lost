import { WEAPONS, WEAPON_IDS, ITEMS, ITEM_IDS } from '../config/index.js';
import { MathUtils } from '../utils/index.js';

/**
 * 升级选择系统 - 管理玩家升级和武器/道具选择
 */
export class UpgradeSystem {
  /**
   * 创建升级系统
   * @param {Phaser.Scene} scene - Phaser场景
   */
  constructor(scene) {
    this.scene = scene;
    this.upgradePool = this.createUpgradePool();

    // 【阶段3新增】记录每个升级项目的等级
    this.upgradeLevels = {};  // { 'missile': 0, 'damage_boost': 0, ... }

    // 【BUG修复】初始化已存在的武器/道具的等级记录（避免显示"新获取"）
    this.initExistingUpgradeLevels();
  }

  /**
   * 创建升级池（所有可用的武器和道具）
   * @returns {Array}
   */
  createUpgradePool() {
    // 合并所有武器和道具
    const weapons = WEAPON_IDS
      .filter(id => id)
      .map(id => WEAPONS[id]);

    const items = ITEM_IDS.map(id => ITEMS[id]);

    return [...weapons, ...items];
  }

  /**
   * 从升级池中随机选择指定数量的升级选项
   * @param {number} count - 选择数量
   * @returns {Array}
   */
  getRandomUpgrades(count = 3) {
    // 创建过滤后的升级池
    let filteredPool = this.upgradePool;

    // 【阶段3新增】过滤掉所有满级项目
    filteredPool = filteredPool.filter(upgrade => !this.isUpgradeMaxed(upgrade));

    // 【BUG修复】如果武器已满，只过滤掉玩家没有的武器
    if (!this.canAddWeapon()) {
      filteredPool = filteredPool.filter(upgrade => {
        // 如果不是武器类型，保留
        if (upgrade.type !== 'weapon') return true;

        // 如果是武器类型，检查玩家是否已拥有（可以升级现有武器）
        const hasWeapon = this.scene.player.weapons.some(w => w.id === upgrade.id);
        return hasWeapon;
      });
      console.warn('武器数量已达上限，只显示可升级的现有武器');
    }

    // 【BUG修复】如果道具已满，只过滤掉玩家没有的道具
    if (!this.canAddItem()) {
      filteredPool = filteredPool.filter(upgrade => {
        // 如果不是道具类型，保留
        if (upgrade.type !== 'stat_boost' && upgrade.type !== 'special') return true;

        // 如果是道具类型，检查玩家是否已拥有（可以升级现有道具）
        const hasItem = this.scene.player.activeItems.some(i => i.id === upgrade.id);
        return hasItem;
      });
      console.warn('道具数量已达上限，只显示可升级的现有道具');
    }

    // Fisher-Yates 洗牌
    const shuffled = MathUtils.shuffle(filteredPool);
    return shuffled.slice(0, count);
  }

  /**
   * 检查是否能添加新武器
   * @returns {boolean}
   */
  canAddWeapon() {
    return this.scene.player.weapons.length < this.scene.player.maxWeapons;
  }

  /**
   * 【BUG修复】检查是否能添加新道具
   * @returns {boolean}
   */
  canAddItem() {
    return this.scene.player.activeItems.length < this.scene.player.maxItems;
  }

  /**
   * 【阶段3新增】获取升级项目的当前等级
   * @param {string} upgradeId - 升级项目ID
   * @returns {number} 当前等级（默认0）
   */
  getUpgradeLevel(upgradeId) {
    return this.upgradeLevels[upgradeId] || 0;
  }

  /**
   * 【阶段3新增】判断升级项目是否已满级
   * @param {Object} upgrade - 升级配置
   * @returns {boolean}
   */
  isUpgradeMaxed(upgrade) {
    const currentLevel = this.getUpgradeLevel(upgrade.id);
    const maxLevel = upgrade.maxLevel || 3;  // 默认最高3级
    return currentLevel >= maxLevel;
  }

  /**
   * 【BUG修复】初始化已存在的武器/道具的等级记录（避免显示"新获取"）
   */
  initExistingUpgradeLevels() {
    // 初始化初始武器的等级（等级为1，表示已获取）
    this.scene.player.weapons.forEach(weapon => {
      this.upgradeLevels[weapon.id] = 1;
      console.log(`【初始等级记录】武器: ${weapon.name} = Lv.1`);
    });

    // 初始化初始道具的等级（等级为1，表示已获取）
    this.scene.player.activeItems.forEach(item => {
      this.upgradeLevels[item.id] = 1;
      console.log(`【初始等级记录】道具: ${item.name} = Lv.1`);
    });
  }

  /**
   * 显示升级选择界面
   * @returns {boolean} 是否成功显示升级界面
   */
  showUpgradeSelection() {
    // 获取随机升级选项
    const upgrades = this.getRandomUpgrades(3);

    // 【BUG修复】检查升级池是否为空
    if (upgrades.length === 0) {
      console.warn('升级池已空，所有项目都已满级，跳过升级界面');
      // 不显示升级界面，直接返回false
      return false;
    }

    // 【阶段3新增】为每个升级选项添加当前等级信息
    const upgradesWithLevel = upgrades.map(upgrade => ({
      ...upgrade,
      currentLevel: this.getUpgradeLevel(upgrade.id),
      maxLevel: upgrade.maxLevel || 3,
    }));

    // 暂停游戏场景
    this.scene.scene.pause('GameScene');

    // 启动升级选择场景，传递升级选项
    this.scene.scene.launch('UpgradeScene', {
      upgrades: upgradesWithLevel,
      callback: (selectedUpgrade) => {
        this.onUpgradeSelected(selectedUpgrade);
      },
    });
    
    return true;  // 成功显示升级界面
  }

  /**
   * 升级选择后的回调
   * @param {Object} selectedUpgrade - 选中的升级配置
   */
  onUpgradeSelected(selectedUpgrade) {
    // 【阶段3新增】获取当前等级并更新
    const currentLevel = this.getUpgradeLevel(selectedUpgrade.id);
    const nextLevel = currentLevel + 1;
    
    // 更新等级记录
    this.upgradeLevels[selectedUpgrade.id] = nextLevel;
    
    console.log(`${selectedUpgrade.name} 升级: Lv.${currentLevel} → Lv.${nextLevel}`);

    // 【阶段3新增】应用等级缩放效果
    const scaledUpgrade = this.applyLevelScaling(selectedUpgrade, currentLevel);

    // 应用升级到玩家（使用缩放后的配置）
    this.scene.player.applyUpgrade(scaledUpgrade);

    // 【调试】打印玩家当前属性状态
    this.scene.player.printPlayerStatus();

    // 关闭升级选择场景
    this.scene.scene.stop('UpgradeScene');

    // 【BUG修复】检查是否还有待处理的升级
    if (this.scene.pendingLevelUps > 0) {
      console.log(`还有${this.scene.pendingLevelUps}次升级待处理，继续显示升级界面`);
      this.scene.processNextLevelUp();
    } else {
      // 所有升级都已处理完毕，恢复游戏场景
      console.log(`所有升级已处理完毕，恢复游戏`);
      this.scene.scene.resume('GameScene');
    }

    // 播放升级特效
    this.playUpgradeEffect();
  }

  /**
   * 【阶段3新增】应用等级缩放效果
   * @param {Object} upgrade - 升级配置
   * @param {number} currentLevel - 当前等级（选择前的等级）
   * @returns {Object} 缩放后的升级配置
   */
  applyLevelScaling(upgrade, currentLevel) {
    // 如果没有levelScaling配置，直接返回原配置
    if (!upgrade.levelScaling) {
      return upgrade;
    }

    // 创建升级配置的副本（避免修改原配置）
    const scaledUpgrade = JSON.parse(JSON.stringify(upgrade));

    // 应用等级缩放（currentLevel=0表示第一次选择，不缩放）
    if (currentLevel > 0) {
      const scaling = upgrade.levelScaling;
      
      // 【BUG修复】处理武器类型的缩放
      if (upgrade.type === 'weapon') {
        // 武器伤害缩放
        if (scaling.damage !== undefined) {
          scaledUpgrade.damage = upgrade.damage * (1 + scaling.damage * currentLevel);
        }
        
        // 武器射速缩放（负数表示减少间隔，射速更快）
        if (scaling.fireRate !== undefined) {
          scaledUpgrade.fireRate = upgrade.fireRate * (1 + scaling.fireRate * currentLevel);
        }
        
        // 武器子弹速度缩放
        if (scaling.bulletSpeed !== undefined) {
          scaledUpgrade.bulletSpeed = upgrade.bulletSpeed * (1 + scaling.bulletSpeed * currentLevel);
        }
        
        // 无人机数量缩放
        if (scaling.droneCount !== undefined) {
          scaledUpgrade.droneCount = upgrade.droneCount + scaling.droneCount * currentLevel;
        }
        
        // 减速力场半径缩放
        if (scaling.radius !== undefined) {
          scaledUpgrade.radius = upgrade.radius * (1 + scaling.radius * currentLevel);
        }
        
        // 减速力场效果缩放
        if (scaling.slowFactor !== undefined) {
          scaledUpgrade.slowFactor = upgrade.slowFactor + scaling.slowFactor * currentLevel;
        }
        
        console.log(`武器等级缩放: Lv.${currentLevel} → Lv.${currentLevel + 1}`, scaledUpgrade);
      }
      
      // 【BUG修复】处理道具类型的缩放：效果值固定，不递增
      if (upgrade.type === 'stat_boost' && scaledUpgrade.effect) {
        // 道具每次升级效果相同，使用基础配置值（不缩放）
        // scaledUpgrade.effect.value 保持不变
        console.log(`道具等级升级: Lv.${currentLevel} → Lv.${currentLevel + 1}，效果值: ${scaledUpgrade.effect.value}（固定）`);
      }

      // 【BUG修复】处理特殊道具类型的缩放（如吸血）：效果值固定，不递增
      if (upgrade.type === 'special' && scaledUpgrade.effect) {
        // 特殊道具每次升级效果相同，使用基础配置值（不缩放）
        // scaledUpgrade.effect.healAmount 保持不变
        console.log(`特殊道具等级升级: Lv.${currentLevel} → Lv.${currentLevel + 1}，效果值: ${scaledUpgrade.effect.healAmount}（固定）`);
      }
    }

    return scaledUpgrade;
  }

  /**
   * 播放升级特效
   */
  playUpgradeEffect() {
    // 在玩家位置播放光环特效
    const player = this.scene.player;
    const effect = this.scene.add.circle(player.x, player.y, 30, 0x6c5ce7, 0.5);
    effect.setDepth(20);

    // 光环扩散动画
    this.scene.tweens.add({
      targets: effect,
      radius: 80,
      alpha: 0,
      duration: 500,
      onComplete: () => {
        effect.destroy();
      },
    });

    // 短暂的屏幕边缘闪烁
    this.scene.cameras.main.flash(200, 100, 92, 231, true);
  }

  /**
   * 添加新的升级选项到池中（动态扩展）
   * @param {Object} upgrade - 新的升级配置
   */
  addToPool(upgrade) {
    this.upgradePool.push(upgrade);
  }

  /**
   * 从池中移除升级选项
   * @param {string} upgradeId - 升级ID
   */
  removeFromPool(upgradeId) {
    this.upgradePool = this.upgradePool.filter(u => u.id !== upgradeId);
  }

  /**
   * 清理升级系统
   */
  destroy() {
    // 清理升级池
    this.upgradePool = [];
  }
}