/**
 * 天赋系统 - 管理角色天赋的冷却和效果执行
 */
export class TalentSystem {
  /**
   * @param {Phaser.Scene} scene - 场景引用
   * @param {Player} player - 玩家引用
   * @param {Object} talentConfig - 天赋配置
   */
  constructor(scene, player, talentConfig) {
    this.scene = scene;
    this.player = player;
    this.talentConfig = talentConfig;

    // 冷却状态
    this.cooldownRemaining = 0;  // 剩余冷却时间（毫秒）
    this.isActive = false;       // 天赋是否激活中
    this.effectTimer = null;     // 效果计时器

    // 保存原始属性值（用于效果结束后恢复）
    this.originalFireRateMultiplier = null;
    this.originalSpeed = null;
  }

  /**
   * 检查是否可以使用天赋
   * @returns {boolean}
   */
  canUse() {
    return this.cooldownRemaining <= 0 && !this.isActive;
  }

  /**
   * 使用天赋
   * @returns {boolean} 是否成功使用
   */
  use() {
    if (!this.canUse()) {
      if (this.isActive) {
        console.log(`【天赋】${this.talentConfig.name} 正在生效中`);
      } else {
        console.log(`【天赋】${this.talentConfig.name} 冷却中 (${(this.cooldownRemaining / 1000).toFixed(1)}秒)`);
      }
      return false;
    }

    this.executeEffect();
    this.startCooldown();
    return true;
  }

  /**
   * 执行天赋效果
   */
  executeEffect() {
    const { effect, value, duration } = this.talentConfig;

    switch (effect) {
      case 'speed_boost':
        // 羽丘跑女：射速与移速翻倍
        this.originalFireRateMultiplier = this.player.fireRateMultiplier;
        this.originalSpeed = this.player.speed;

        // 应用效果（射速倍率乘以0.5=间隔减半=射速翻倍）
        this.player.fireRateMultiplier *= value.fireRateMultiplier;
        this.player.speed *= value.speedMultiplier;

        // 射速下限保护
        this.player.fireRateMultiplier = Math.max(0.2, this.player.fireRateMultiplier);

        this.isActive = true;
        console.log(`【天赋激活】${this.talentConfig.name}: 射速×${(1 / value.fireRateMultiplier).toFixed(1)}, 移速×${value.speedMultiplier}`);

        // 持续时间后恢复
        this.effectTimer = this.scene.time.delayedCall(duration, () => {
          this.player.fireRateMultiplier = this.originalFireRateMultiplier;
          this.player.speed = this.originalSpeed;
          this.isActive = false;
          this.originalFireRateMultiplier = null;
          this.originalSpeed = null;
          console.log(`【天赋结束】${this.talentConfig.name}: 属性已恢复`);
        });
        break;

      case 'shield':
        // 护盾：临时获得护盾
        this.player.hasShield = true;
        this.player.shieldCharges = value.shieldAmount;
        this.player.shieldVisual.setVisible(true);
        this.isActive = true;
        console.log(`【天赋激活】${this.talentConfig.name}: 护盾+${value.shieldAmount}`);

        // 持续时间后移除护盾
        this.effectTimer = this.scene.time.delayedCall(duration, () => {
          this.player.hasShield = false;
          this.player.shieldCharges = 0;
          this.player.shieldVisual.setVisible(false);
          this.isActive = false;
          console.log(`【天赋结束】${this.talentConfig.name}: 护盾已消失`);
        });
        break;

      default:
        console.warn(`【天赋】未知天赋类型: ${effect}`);
    }
  }

  /**
   * 开始冷却
   */
  startCooldown() {
    this.cooldownRemaining = this.talentConfig.cooldown;

    // 每帧在update中递减冷却时间
  }

  /**
   * 更新（每帧调用）
   * @param {number} delta - 帧间隔时间（毫秒）
   */
  update(delta) {
    // 递减冷却时间
    if (this.cooldownRemaining > 0) {
      this.cooldownRemaining -= delta;
      if (this.cooldownRemaining <= 0) {
        this.cooldownRemaining = 0;
        console.log(`【天赋】${this.talentConfig.name} 冷却完成，可再次使用`);
      }
    }
  }

  /**
   * 获取冷却进度（0~1，1=可用，0=刚使用）
   * @returns {number}
   */
  getCooldownProgress() {
    if (this.cooldownRemaining <= 0) return 1;
    return 1 - (this.cooldownRemaining / this.talentConfig.cooldown);
  }

  /**
   * 获取剩余冷却秒数
   * @returns {number}
   */
  getCooldownSeconds() {
    return Math.max(0, this.cooldownRemaining / 1000);
  }
}
