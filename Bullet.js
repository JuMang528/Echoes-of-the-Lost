import Phaser from 'phaser';

/**
 * 子弹类 - 玩家子弹和敌人子弹
 */
export class Bullet extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'bullet');

    // 添加到场景和物理系统
    scene.add.existing(this);
    scene.physics.add.existing(this);

    // 子弹属性
    this.damage = 10;
    this.speed = 600;
    this.pierceCount = 0; // 穿透次数
    this.isPlayerBullet = true; // 默认为玩家子弹
    this.homing = false; // 追踪属性
    this.targetEnemy = null; // 追踪目标

    // 设置物理属性
    this.body.setSize(8, 16);
    this.setCollideWorldBounds(false);
    this.setScale(0.8);
  }

  /**
   * 发射子弹
   * @param {number} x - X坐标
   * @param {number} y - Y坐标
   * @param {number} velocityX - X方向速度
   * @param {number} velocityY - Y方向速度
   * @param {number} damage - 伤害值
   * @param {boolean} isPlayerBullet - 是否为玩家子弹
   * @param {Object} options - 其他选项
   */
  fire(x, y, velocityX, velocityY, damage, isPlayerBullet = true, options = {}) {

    // 设置子弹位置
    this.setPosition(x, y);
    // 激活子弹（让它可见、可碰撞）
    this.setActive(true);
    this.setVisible(true);
    // 设置速度（开始移动）
    this.setVelocity(velocityX, velocityY);

    this.damage = damage;
    this.isPlayerBullet = isPlayerBullet;
    this.pierceCount = options.pierceCount || 0;
    this.homing = options.homing || false; // 追踪属性

    // 如果是追踪导弹，保存初始速度大小
    if (this.homing) {
      this.baseSpeed = Math.sqrt(velocityX * velocityX + velocityY * velocityY);
    }
   

    // 根据类型设置颜色和外观
    if (isPlayerBullet) {
      this.setTint(0x00cec9); // 青色
    } else {
      this.setTint(0xff6b6b); // 红色
    }

    // 根据类型设置缩放（显式设置，避免对象池状态残留）
    if (options.bulletType === 'laser') {
      // 激光武器：细长的青色光束
      this.setTint(0x00cec9);
      this.setScale(0.3, 2.5);
      this.setAlpha(0.8);
    } else if (options.bulletType === 'missile') {
      // 导弹武器：紫色的圆形导弹
      this.setTint(0x6c5ce7);
      this.setScale(1.2);
    } else if (options.bulletType === 'drone_bullet') {
      // 无人机子弹：紫色小子弹
      this.setTint(0xa29bfe);
      this.setScale(0.6);
    } else {
      // normal类型（包括基础武器）：显式设置默认缩放，避免对象池状态残留
      this.setScale(0.8);
    }
  }

  /**
   * 更新子弹状态
   * @param {number} time - 当前时间
   * @param {number} delta - 时间增量
   */
  update(time, delta) {
    // 如果是追踪导弹，执行追踪逻辑
    if (this.homing && this.isPlayerBullet && this.active) {
      this.updateHoming(time, delta);
    }

    // 如果子弹离开屏幕，回收
    if (this.y < -50 || this.y > this.scene.game.config.height + 50 ||
        this.x < -50 || this.x > this.scene.game.config.width + 50) {
      this.deactivate();
    }
  }

  /**
   * 更新追踪逻辑
   * @param {number} time - 当前时间
   * @param {number} delta - 时间增量
   */
  updateHoming(time, delta) {
    // 查找最近的敌人
    const enemies = this.scene.enemies.getChildren().filter(e => e.active);
    if (enemies.length === 0) {
      return;
    }

    // 找到最近的敌人
    let nearestEnemy = null;
    let minDistance = Infinity;

    for (const enemy of enemies) {
      const distance = Math.sqrt(
        Math.pow(enemy.x - this.x, 2) + Math.pow(enemy.y - this.y, 2)
      );
      if (distance < minDistance) {
        minDistance = distance;
        nearestEnemy = enemy;
      }
    }

    // 如果找到敌人，调整方向
    if (nearestEnemy && this.baseSpeed) {
      const angle = Math.atan2(
        nearestEnemy.y - this.y,
        nearestEnemy.x - this.x
      );

      // 设置速度方向朝向敌人，保持速度大小
      const speedX = Math.cos(angle) * this.baseSpeed;
      const speedY = Math.sin(angle) * this.baseSpeed;

      this.setVelocity(speedX, speedY);
    }
  }

  /**
   * 击中目标后的处理
   */
  hitTarget() {
    if (this.pierceCount > 0) {
      this.pierceCount--;
      // 穿透效果：子弹继续飞行
    } else {
      this.deactivate();
    }
  }

  /**
   * 激活子弹（从对象池）
   */
  activate() {
    this.setActive(true);
    this.setVisible(true);
  }

  /**
   * 回收子弹（到对象池）
   */
  deactivate() {
    this.setActive(false);//是否碰撞
    this.setVisible(false);//是否可见
    this.setVelocity(0, 0);
    this.setPosition(-100, -100);
  }

  /**
   * 重置子弹状态
   */
  reset() {
    this.deactivate();
    this.damage = 10;
    this.pierceCount = 0;
    this.isPlayerBullet = true;
    this.setTint(0x00cec9);
    this.setScale(0.8);
  }
}