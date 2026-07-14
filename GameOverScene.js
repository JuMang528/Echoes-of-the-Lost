import Phaser from 'phaser';
import { GAME_CONFIG } from '../config/index.js';
import { audioManager } from '../audio/index.js';

/**
 * 游戏结束场景
 */
export class GameOverScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameOverScene' });
  }

  init(data) {
    this.finalScore = data.score || 0;
    this.gameTime = data.gameTime || 0;
    this.level = data.level || 1;
    this.wave = data.wave || 1;
  }

  create() {
    // 半透明背景
    const bg = this.add.rectangle(
      this.game.config.width / 2,
      this.game.config.height / 2,
      this.game.config.width,
      this.game.config.height,
      0x000000,
      0.8
    );

    // 游戏结束标题
    const title = this.add.text(
      this.game.config.width / 2,
      200,
      '游戏结束',
      {
        fontSize: '64px',
        fontFamily: 'Arial, sans-serif',
        color: GAME_CONFIG.colors.danger,
        fontStyle: 'bold',
      }
    );
    title.setOrigin(0.5);

    // 最终分数（大号金色显示）
    const scoreText = this.add.text(
      this.game.config.width / 2,
      320,
      `${this.finalScore}`,
      {
        fontSize: '72px',
        fontFamily: 'Arial, sans-serif',
        color: GAME_CONFIG.colors.gold,
        fontStyle: 'bold',
      }
    );
    scoreText.setOrigin(0.5);

    // 分数标签
    const scoreLabel = this.add.text(
      this.game.config.width / 2,
      260,
      '最终分数',
      {
        fontSize: '28px',
        fontFamily: 'Arial, sans-serif',
        color: '#ffffff',
      }
    );
    scoreLabel.setOrigin(0.5);

    // 统计信息
    const statsText = this.add.text(
      this.game.config.width / 2,
      420,
      `游戏时长: ${this.gameTime}秒\n达到等级: ${this.level}\n完成波次: ${this.wave}`,
      {
        fontSize: '22px',
        fontFamily: 'Arial, sans-serif',
        color: '#cccccc',
        align: 'center',
        lineSpacing: 10,
      }
    );
    statsText.setOrigin(0.5);

    // 重新开始按钮
    const restartButton = this.add.text(
      this.game.config.width / 2,
      550,
      '重新开始',
      {
        fontSize: '32px',
        fontFamily: 'Arial, sans-serif',
        color: '#ffffff',
        backgroundColor: GAME_CONFIG.colors.success,
        padding: { x: 30, y: 15 },
      }
    );
    restartButton.setOrigin(0.5);
    restartButton.setInteractive({ useHandCursor: true });

    restartButton.on('pointerover', () => {
      restartButton.setScale(1.1);
    });

    restartButton.on('pointerout', () => {
      restartButton.setScale(1);
    });

    restartButton.on('pointerdown', () => {
      audioManager.playClick(); // 播放点击音效
      this.scene.start('GameScene');
    });

    // 返回主菜单按钮
    const menuButton = this.add.text(
      this.game.config.width / 2,
      650,
      '返回主菜单',
      {
        fontSize: '24px',
        fontFamily: 'Arial, sans-serif',
        color: '#ffffff',
        backgroundColor: '#000000aa',
        padding: { x: 20, y: 10 },
      }
    );
    menuButton.setOrigin(0.5);
    menuButton.setInteractive({ useHandCursor: true });

    menuButton.on('pointerover', () => {
      menuButton.setStyle({ backgroundColor: GAME_CONFIG.colors.secondary });
    });

    menuButton.on('pointerout', () => {
      menuButton.setStyle({ backgroundColor: '#000000aa' });
    });

    menuButton.on('pointerdown', () => {
      audioManager.playClick(); // 播放点击音效
      this.scene.start('MenuScene');
    });

    // 最高分提示（如果破了记录）
    const highScore = localStorage.getItem('highScore') || 0;
    if (this.finalScore >= highScore) {
      const newRecordText = this.add.text(
        this.game.config.width / 2,
        380,
        '🎉 新纪录！',
        {
          fontSize: '36px',
          fontFamily: 'Arial, sans-serif',
          color: GAME_CONFIG.colors.gold,
          fontStyle: 'bold',
        }
      );
      newRecordText.setOrigin(0.5);

      // 新纪录闪烁动画
      this.tweens.add({
        targets: newRecordText,
        alpha: 0.5,
        duration: 500,
        yoyo: true,
        repeat: -1,
      });
    }
  }
}