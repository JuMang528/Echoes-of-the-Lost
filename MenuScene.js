import Phaser from 'phaser';
import { GAME_CONFIG } from '../config/index.js';
import { CharacterSelector } from '../ui/CharacterSelector.js';
import { SettingsPanel } from '../ui/index.js';
import { audioManager } from '../audio/index.js';

/**
 * 主菜单场景
 */
export class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MenuScene' });
  }

  create() {
    // 播放菜单背景音乐
    audioManager.playMenuBGM();

    // 游戏标题
    const title = this.add.text(
      this.game.config.width / 2,
      80,
      '飞机大战肉鸽',
      {
        fontSize: '64px',
        fontFamily: 'Arial, sans-serif',
        color: GAME_CONFIG.colors.gold,
        fontStyle: 'bold',
      }
    );
    title.setOrigin(0.5);

    // 标题动画（上下浮动）
    this.tweens.add({
      targets: title,
      y: 90,
      duration: 1500,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1,
    });

    // 【阶段4】角色选择器
    this.characterSelector = new CharacterSelector(
      this,
      this.game.config.width / 2,
      300
    );

    // 开始游戏按钮
    const startButton = this.add.text(
      this.game.config.width / 2,
      440,
      '开始游戏',
      {
        fontSize: '32px',
        fontFamily: 'Arial, sans-serif',
        color: '#ffffff',
        backgroundColor: GAME_CONFIG.colors.primary,
        padding: { x: 30, y: 15 },
      }
    );
    startButton.setOrigin(0.5);
    startButton.setInteractive({ useHandCursor: true });

    // 按钮hover效果
    startButton.on('pointerover', () => {
      audioManager.playClick(); // 播放悬停音效
      startButton.setStyle({ backgroundColor: GAME_CONFIG.colors.secondary });
      startButton.setScale(1.1);
    });

    startButton.on('pointerout', () => {
      startButton.setStyle({ backgroundColor: GAME_CONFIG.colors.primary });
      startButton.setScale(1);
    });

    // 【阶段4】点击开始游戏，传入角色ID
    startButton.on('pointerdown', () => {
      audioManager.playClick(); // 播放点击音效
      const characterId = this.characterSelector.getSelectedId();
      this.scene.start('GameScene', { characterId });
    });

    // 游戏说明按钮
    const helpButton = this.add.text(
      this.game.config.width / 2 - 80,
      510,
      '游戏说明',
      {
        fontSize: '24px',
        fontFamily: 'Arial, sans-serif',
        color: '#ffffff',
        backgroundColor: '#000000aa',
        padding: { x: 20, y: 10 },
      }
    );
    helpButton.setOrigin(0.5);
    helpButton.setInteractive({ useHandCursor: true });

    helpButton.on('pointerdown', () => {
      audioManager.playClick(); // 播放点击音效
      this.showHelp();
    });

    // 系统设置按钮
    const settingsButton = this.add.text(
      this.game.config.width / 2 + 80,
      510,
      '系统设置',
      {
        fontSize: '24px',
        fontFamily: 'Arial, sans-serif',
        color: '#ffffff',
        backgroundColor: '#000000aa',
        padding: { x: 20, y: 10 },
      }
    );
    settingsButton.setOrigin(0.5);
    settingsButton.setInteractive({ useHandCursor: true });

    settingsButton.on('pointerover', () => {
      audioManager.playClick();
      settingsButton.setStyle({ backgroundColor: GAME_CONFIG.colors.secondary });
    });

    settingsButton.on('pointerout', () => {
      settingsButton.setStyle({ backgroundColor: '#000000aa' });
    });

    settingsButton.on('pointerdown', () => {
      audioManager.playClick();
      this.showSettings();
    });

    // 最高分显示（从本地存储读取）
    const highScore = localStorage.getItem('highScore') || 0;
    const highScoreText = this.add.text(
      this.game.config.width - 30,
      this.game.config.height - 30,
      `最高分: ${highScore}`,
      {
        fontSize: '20px',
        fontFamily: 'Arial, sans-serif',
        color: GAME_CONFIG.colors.gold,
      }
    );
    highScoreText.setOrigin(1, 1);

    // 操作提示
    const controlsText = this.add.text(
      this.game.config.width / 2,
      570,
      'WASD/方向键移动 | 自动射击 | Q天赋',
      {
        fontSize: '16px',
        fontFamily: 'Arial, sans-serif',
        color: '#ffffff',
      }
    );
    controlsText.setOrigin(0.5);

    // 创建星空背景
    this.createStarfield();
  }

  /**
   * 显示游戏说明
   */
  showHelp() {
    // 创建说明弹窗
    const bg = this.add.rectangle(
      this.game.config.width / 2,
      this.game.config.height / 2,
      500,
      400,
      0x000000,
      0.9
    );
    bg.setDepth(200);

    const helpTitle = this.add.text(
      this.game.config.width / 2,
      this.game.config.height / 2 - 150,
      '游戏说明',
      {
        fontSize: '32px',
        fontFamily: 'Arial, sans-serif',
        color: GAME_CONFIG.colors.primary,
      }
    );
    helpTitle.setOrigin(0.5);
    helpTitle.setDepth(200);

    const helpContent = this.add.text(
      this.game.config.width / 2,
      this.game.config.height / 2,
      '使用WASD或方向键控制飞机移动\n飞机自动射击\n击杀敌人获得经验和分数\n升级时选择武器和道具增强实力\n\n武器：双管炮、散弹、激光、导弹\n道具：攻击力、射速、移速、生命、护盾等',
      {
        fontSize: '18px',
        fontFamily: 'Arial, sans-serif',
        color: '#ffffff',
        align: 'center',
        lineSpacing: 10,
      }
    );
    helpContent.setOrigin(0.5);
    helpContent.setDepth(200);

    const closeButton = this.add.text(
      this.game.config.width / 2,
      this.game.config.height / 2 + 150,
      '关闭',
      {
        fontSize: '24px',
        fontFamily: 'Arial, sans-serif',
        color: '#ffffff',
        backgroundColor: GAME_CONFIG.colors.primary,
        padding: { x: 20, y: 10 },
      }
    );
    closeButton.setOrigin(0.5);
    closeButton.setInteractive({ useHandCursor: true });
    closeButton.setDepth(200);

    closeButton.on('pointerdown', () => {
      audioManager.playClick(); // 播放点击音效
      bg.destroy();
      helpTitle.destroy();
      helpContent.destroy();
      closeButton.destroy();
    });
  }

  /**
   * 显示系统设置面板
   */
  showSettings() {
    // 创建设置面板
    this.settingsPanel = new SettingsPanel(
      this,
      this.game.config.width / 2,
      this.game.config.height / 2,
      () => {
        // 关闭回调
        this.settingsPanel = null;
      }
    );
  }

  /**
   * 创建星空背景
   */
  createStarfield() {
    // 创建星星粒子
    for (let i = 0; i < 50; i++) {
      const x = Phaser.Math.Between(0, this.game.config.width);
      const y = Phaser.Math.Between(0, this.game.config.height);
      const size = Phaser.Math.Between(1, 3);
      const star = this.add.circle(x, y, size, 0xffffff, Phaser.Math.FloatBetween(0.3, 1));

      // 星星缓慢向下移动
      this.tweens.add({
        targets: star,
        y: this.game.config.height + 10,
        duration: Phaser.Math.Between(5000, 10000),
        repeat: -1,
        onRepeat: () => {
          star.y = -10;
          star.x = Phaser.Math.Between(0, this.game.config.width);
        },
      });
    }
  }
}