import Phaser from 'phaser';

/**
 * 输入处理系统 - 处理玩家键盘输入
 */
export class InputSystem {
  /**
   * 创建输入系统
   * @param {Phaser.Scene} scene - Phaser场景
   */
  constructor(scene) {
    this.scene = scene;
    this.keys = null;
    this.setupKeys();
  }

  /**
   * 设置键盘按键
   */
  setupKeys() {
    this.keys = this.scene.input.keyboard.addKeys({
      // WASD移动
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,

      // 方向键移动
      upArrow: Phaser.Input.Keyboard.KeyCodes.UP,
      downArrow: Phaser.Input.Keyboard.KeyCodes.DOWN,
      leftArrow: Phaser.Input.Keyboard.KeyCodes.LEFT,
      rightArrow: Phaser.Input.Keyboard.KeyCodes.RIGHT,

      // 暂停键
      pause: Phaser.Input.Keyboard.KeyCodes.P,

      // 【阶段4】天赋键
      talent: Phaser.Input.Keyboard.KeyCodes.Q,
    });

    // 添加暂停键监听
    // if (this.keys.pause) {
    //   this.keys.pause.on('down', () => {
    //     if (this.scene.scene.isActive('GameScene')) {
    //       this.scene.togglePause();
    //       // 这里可以暂停UI显示，暂时简化处理
    //     }
    //   });
    // }
  }

  /**
   * 检查是否按上
   * @returns {boolean}
   */
  isUp() {
    return this.keys.up.isDown || this.keys.upArrow.isDown;
  }

  /**
   * 检查是否按下
   * @returns {boolean}
   */
  isDown() {
    return this.keys.down.isDown || this.keys.downArrow.isDown;
  }

  /**
   * 检查是否按左
   * @returns {boolean}
   */
  isLeft() {
    return this.keys.left.isDown || this.keys.leftArrow.isDown;
  }

  /**
   * 检查是否按右
   * @returns {boolean}
   */
  isRight() {
    return this.keys.right.isDown || this.keys.rightArrow.isDown;
  }

  /**
   * 检查是否暂停
   * @returns {boolean}
   */
  isPauseJustPressed() {
    return Phaser.Input.Keyboard.JustDown(this.keys.pause);
  }

  /**
   * 【阶段4】检测天赋键是否按下
   * @returns {boolean}
   */
  isTalentPressed() {
    return Phaser.Input.Keyboard.JustDown(this.keys.talent);
  }

  /**
   * 清理输入系统
   * 触发该方法则不进行任何输入检测与处理
   */
  destroy() {
    if (this.keys) {
      this.scene.input.keyboard.clearCaptures();
    }
  }
}