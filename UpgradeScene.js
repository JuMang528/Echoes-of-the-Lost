import Phaser from 'phaser';
import { GAME_CONFIG } from '../config/index.js';
import { audioManager } from '../audio/index.js';

/**
 * 升级选择场景 - 玩家选择武器或道具
 */
export class UpgradeScene extends Phaser.Scene {
  constructor() {
    super({ key: 'UpgradeScene' });
  }

  init(data) {
    this.upgrades = data.upgrades;// 升级选项数组
    this.callback = data.callback;// 升级选择回调函数
  }

  create() {
    // 半透明背景遮罩
    const bg = this.add.rectangle(
      this.game.config.width / 2,
      this.game.config.height / 2,
      this.game.config.width,
      this.game.config.height,
      0x000000,
      0.7
    );

    // 标题
    const title = this.add.text(
      this.game.config.width / 2,
      150,
      '选择升级',
      {
        fontSize: '48px',
        fontFamily: 'Arial, sans-serif',
        color: GAME_CONFIG.colors.gold,
        fontStyle: 'bold',
      }
    );
    title.setOrigin(0.5);

    // 创建升级选项卡牌
    this.createUpgradeCards();
  }

  /**
   * 创建升级选项卡牌
   */
  createUpgradeCards() {
    const cardWidth = 300;
    const cardHeight = 400;
    const spacing = 50;
    const startX = (this.game.config.width - (cardWidth * 3 + spacing * 2)) / 2 + cardWidth / 2;
    const startY = this.game.config.height / 2;

    this.upgrades.forEach((upgrade, index) => {
      const x = startX + index * (cardWidth + spacing);
      const y = startY;

      this.createUpgradeCard(x, y, upgrade, index);
    });
  }

  /**
   * 创建单个升级卡牌
   * @param {number} x - X坐标
   * @param {number} y - Y坐标
   * @param {Object} upgrade - 升级配置
   * @param {number} index - 卡牌索引
   */
  createUpgradeCard(x, y, upgrade, index) {
    // 卡牌背景
    const cardBg = this.add.rectangle(x, y, 280, 350, 0x2d2d44, 0.9);
    cardBg.setStrokeStyle(3, upgrade.iconColor || GAME_CONFIG.colors.primary);

    // 卡牌索引标签
    const indexText = this.add.text(x, y - 140, `${index + 1}`, {
      fontSize: '20px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff',
      backgroundColor: GAME_CONFIG.colors.primary,
      padding: { x: 10, y: 5 },
    });
    indexText.setOrigin(0.5);

    // 升级类型图标（使用颜色圆点表示）
    const iconBg = this.add.circle(x, y - 70, 40, upgrade.iconColor || GAME_CONFIG.colors.primary);

    // 升级名称
    const nameText = this.add.text(x, y + 20, upgrade.name, {
      fontSize: '28px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    nameText.setOrigin(0.5);

    // 【阶段3新增】等级显示
    const currentLevel = upgrade.currentLevel || 0;
    const maxLevel = upgrade.maxLevel || 3;
    const nextLevel = currentLevel + 1;
    
    let levelText;
    if (currentLevel === 0) {
      // 第一次选择：显示"新"
      levelText = this.add.text(x, y + 55, '新', {
        fontSize: '18px',
        fontFamily: 'Arial, sans-serif',
        color: GAME_CONFIG.colors.success,
        fontStyle: 'bold',
      });
    } else if (currentLevel >= maxLevel) {
      // 已满级：不应该出现（已过滤），但以防万一显示满级
      levelText = this.add.text(x, y + 55, `Lv.${currentLevel} ★MAX`, {
        fontSize: '18px',
        fontFamily: 'Arial, sans-serif',
        color: GAME_CONFIG.colors.gold,
        fontStyle: 'bold',
      });
    } else {
      // 正常升级：显示下一级
      levelText = this.add.text(x, y + 55, `Lv.${currentLevel} → Lv.${nextLevel}`, {
        fontSize: '18px',
        fontFamily: 'Arial, sans-serif',
        color: GAME_CONFIG.colors.accent,
      });
    }
    levelText.setOrigin(0.5);

    // 升级类型标签
    const typeText = this.add.text(x, y + 80, upgrade.type === 'weapon' ? '武器' : '道具', {
      fontSize: '18px',
      fontFamily: 'Arial, sans-serif',
      color: upgrade.iconColor || GAME_CONFIG.colors.accent,
    });
    typeText.setOrigin(0.5);

    // 升级描述
    const descText = this.add.text(x, y + 110, upgrade.description, {
      fontSize: '16px',
      fontFamily: 'Arial, sans-serif',
      color: '#cccccc',
      align: 'center',
      wordWrap: { width: 250 },
    });
    descText.setOrigin(0.5);

    // 使卡牌可交互
    cardBg.setInteractive({ useHandCursor: true });

    // Hover效果
    cardBg.on('pointerover', () => {
      audioManager.playClick(); // 播放悬停音效
      cardBg.setFillStyle(0x3d3d54, 1);
      cardBg.setScale(1.05);
      this.tweens.add({
        targets: cardBg,
        scaleX: 1.05,
        scaleY: 1.05,
        duration: 100,
      });
    });

    cardBg.on('pointerout', () => {
      cardBg.setFillStyle(0x2d2d44, 0.9);
      cardBg.setScale(1);
    });

    // 点击选择
    cardBg.on('pointerdown', () => {
      audioManager.playPowerUp(); // 播放选择音效
      this.selectUpgrade(upgrade);
    });

    // 卡牌从底部滑入动画（延迟）
    cardBg.setY(this.game.config.height + 200);
    indexText.setY(this.game.config.height + 60);
    iconBg.setY(this.game.config.height + 130);
    nameText.setY(this.game.config.height + 220);
    levelText.setY(this.game.config.height + 255);
    typeText.setY(this.game.config.height + 280);
    descText.setY(this.game.config.height + 310);

    // 分别设置每个元素的滑入动画
    this.tweens.add({
      targets: cardBg,
      y: y,
      duration: 400,
      delay: index * 100,
      ease: 'Back.easeOut',
    });

    this.tweens.add({
      targets: indexText,
      y: y - 140,
      duration: 400,
      delay: index * 100,
      ease: 'Back.easeOut',
    });

    this.tweens.add({
      targets: iconBg,
      y: y - 70,
      duration: 400,
      delay: index * 100,
      ease: 'Back.easeOut',
    });

    this.tweens.add({
      targets: nameText,
      y: y + 20,
      duration: 400,
      delay: index * 100,
      ease: 'Back.easeOut',
    });

    this.tweens.add({
      targets: levelText,
      y: y + 55,
      duration: 400,
      delay: index * 100,
      ease: 'Back.easeOut',
    });

    this.tweens.add({
      targets: typeText,
      y: y + 80,
      duration: 400,
      delay: index * 100,
      ease: 'Back.easeOut',
    });

    this.tweens.add({
      targets: descText,
      y: y + 110,
      duration: 400,
      delay: index * 100,
      ease: 'Back.easeOut',
    });
  }

  /**
   * 选择升级
   * @param {Object} upgrade - 选中的升级
   */
  selectUpgrade(upgrade) {
    // 播放选择音效（可选）
    // this.sound.play('select');

    // 闪烁效果
    this.cameras.main.flash(200, parseInt(upgrade.iconColor.replace('#', ''), 16));

    // 调用回调函数
    if (this.callback) {
      this.callback(upgrade);
    }
  }
}