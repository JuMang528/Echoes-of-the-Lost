import { audioManager } from '../audio/index.js';

/**
 * 碰撞检测系统 - 管理游戏中所有碰撞
 */
export class CollisionSystem {
  /**
   * 创建碰撞系统
   * @param {Phaser.Scene} scene - Phaser场景
   */
  constructor(scene) {
    this.scene = scene;
  }

  /**
   * 设置所有碰撞检测
   */
  setup() {
    // 玩家子弹 vs 敌人
    //overlap：只检测碰撞，不产生物理反弹
    //collider：检测碰撞并产生物理反弹
    this.scene.physics.add.overlap(
      this.scene.playerBullets,
      this.scene.enemies,
      this.onBulletHitEnemy,// 玩家子弹击中敌人【碰撞回调函数】
      null,
      this
    );

    // 敌人子弹 vs 玩家
    this.scene.physics.add.overlap(
      this.scene.enemyBullets,
      this.scene.player,
      this.onBulletHitPlayer,
      null,
      this
    );

    // 敌人 vs 玩家（碰撞伤害）
    this.scene.physics.add.overlap(
      this.scene.player,
      this.scene.enemies,
      this.onEnemyHitPlayer,
      null,
      this
    );
  }

  /**
   * 玩家子弹击中敌人
   * @param {Bullet} bullet - 子弹对象
   * @param {Enemy} enemy - 敌人对象
   */
  onBulletHitEnemy(bullet, enemy) {
    if (!bullet.active || !enemy.active) return;

    // 敌人受伤
    enemy.takeDamage(bullet.damage);

    // 子弹处理（可能穿透）
    bullet.hitTarget();

    // 播放击中特效（小型闪烁或粒子）
    this.createHitEffect(enemy.x, enemy.y);
  }

  /**
   * 敌人子弹击中玩家
   * @param {Bullet} bullet - 子弹对象
   * @param {Player} player - 玩家对象
   */
  onBulletHitPlayer(player, bullet) {
    console.log('回调参数:', { bullet, player });
    console.log('bullet类型:', bullet.constructor.name, 'active:', bullet.active);
    console.log('player类型:', player.constructor.name, 'active:', player.active);
    console.log('player是否有takeDamage方法:', typeof player.takeDamage);
    if (!bullet.active || !player.active) return;

    // 玩家受伤（敌人子弹伤害较高）
    player.takeDamage(bullet.damage);
   
    // 回收子弹
    bullet.hitTarget();
  }

  /**
   * 敌人碰撞玩家
   * @param {Player} player - 玩家对象
   * @param {Enemy} enemy - 敌人对象
   */
  onEnemyHitPlayer(player, enemy) {
    if (!player.active || !enemy.active) return;

    // 【修复】检查玩家是否处于无敌状态（无敌时间内不受伤）
    if (player.isInvincible) {
      return;  // 无敌时间内，不触发碰撞伤害
    }

    // 【新增】高速敌机特殊处理：碰撞后直接死亡，不提供经验和分数
    if (enemy.enemyType === 'FAST') {
      // 玩家受伤
      player.takeDamage(enemy.damage);

      // 高速敌机直接死亡（不触发onDeath，不提供经验和分数）
      enemy.resolveWaveEnemy(false);  // false表示不是被击杀
      enemy.deactivate();

      // 击退效果（玩家被推向反方向）
      const angle = Math.atan2(player.y - enemy.y, player.x - enemy.x);
      player.setVelocity(
        Math.cos(angle) * 200,
        Math.sin(angle) * 200
      );

      return;  // 提前返回，不执行后续逻辑
    }

    // 【阶段4】护盾天赋：敌人碰撞护盾直接死亡，不提供经验和分数
    if (player.hasShield && player.shieldCharges > 0) {
      // 护盾碰撞特效
      this.createShieldHitEffect(enemy.x, enemy.y);

      // 敌人直接死亡（不触发onDeath，不提供经验和分数）
      enemy.resolveWaveEnemy(false);
      enemy.deactivate();

      // 消耗一层护盾
      player.shieldCharges--;
      if (player.shieldCharges <= 0) {
        player.hasShield = false;
        player.shieldVisual.setVisible(false);
        // 通知天赋系统护盾已消耗完
        if (player.talentSystem && player.talentSystem.isActive) {
          player.talentSystem.isActive = false;
          if (player.talentSystem.effectTimer) {
            player.talentSystem.effectTimer.remove();
            player.talentSystem.effectTimer = null;
          }
          console.log(`【天赋结束】护盾已全部消耗`);
        }
      }
      return;
    }

    // 玩家受伤（碰撞伤害较高）
    player.takeDamage(enemy.damage);

    // 敌人也受伤
    enemy.takeDamage(player.damage * 0.5);

    // 击退效果（玩家被推向反方向）
    const angle = Math.atan2(player.y - enemy.y, player.x - enemy.x);
    player.setVelocity(
      Math.cos(angle) * 200,
      Math.sin(angle) * 200
    );

    // 短暂停止玩家射击
    player.lastFireTime += 500;
  }

  /**
   * 创建击中特效
   * @param {number} x - X坐标
   * @param {number} y - Y坐标
   */
  createHitEffect(x, y) {
    // 简单的闪烁圆点特效
    const effect = this.scene.add.circle(x, y, 10, 0xffffff, 0.8);
    effect.setDepth(15);

    // 缩小消失动画
    this.scene.tweens.add({
      targets: effect,
      scale: 0,
      alpha: 0,
      duration: 150,
      onComplete: () => {
        effect.destroy();
      },
    });
  }

  /**
   * 创建护盾碰撞特效
   * @param {number} x - X坐标
   * @param {number} y - Y坐标
   */
  createShieldHitEffect(x, y) {
    // 护盾碰撞：青色光环扩散
    const effect = this.scene.add.circle(x, y, 15, 0x00cec9, 0.6);
    effect.setStrokeStyle(2, 0xffffff);
    effect.setDepth(15);

    this.scene.tweens.add({
      targets: effect,
      scale: 2,
      alpha: 0,
      duration: 300,
      onComplete: () => {
        effect.destroy();
      },
    });
  }

  /**
   * 清理碰撞系统
   */
  destroy() {
    // Phaser会自动清理物理系统的碰撞检测
  }
}