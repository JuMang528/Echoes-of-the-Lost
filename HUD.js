import Phaser from 'phaser';
import { GAME_CONFIG } from '../config/index.js';
/**
 * HUD界面 - 游戏中显示的信息界面
 */
export class HUD {
  /**
   * 创建HUD
   * @param {Phaser.Scene} scene - Phaser场景
   */
  constructor(scene) {
    this.scene = scene;

    // 创建HUD元素
    this.createHealthBar();
    this.createScoreDisplay();
    this.createLevelDisplay();
    this.createWaveDisplay();
    this.createTalentDisplay();
  }

  /**
   * 创建生命值显示
   */
  createHealthBar() {
    // 生命值文本
    this.healthText = this.scene.add.text(30, 30, '生命: 100/100', {
      fontSize: '20px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff',
      backgroundColor: '#000000aa',
      padding: { x: 10, y: 5 },
    });
    this.healthText.setScrollFactor(0);
    this.healthText.setDepth(100);

    // 生命值图标（心形）
    this.healthIcon = this.scene.add.text(20, 30, '❤️', {
      fontSize: '20px',
    });
    this.healthIcon.setScrollFactor(0);
    this.healthIcon.setDepth(100);
  }

  /**
   * 创建分数显示
   */
  createScoreDisplay() {
    this.scoreText = this.scene.add.text(
      this.scene.game.config.width - 30,
      30,
      '分数: 0',
      {
        fontSize: '24px',
        fontFamily: 'Arial, sans-serif',
        color: GAME_CONFIG.colors.gold,
        backgroundColor: '#000000aa',
        padding: { x: 10, y: 5 },
      }
    );
    this.scoreText.setOrigin(1, 0);
    this.scoreText.setScrollFactor(0);
    this.scoreText.setDepth(100);
  }

  /**
   * 创建等级和经验显示
   */
  createLevelDisplay() {
    // 等级徽章
    this.levelText = this.scene.add.text(30, 70, 'Lv.1', {
      fontSize: '18px',
      fontFamily: 'Arial, sans-serif',
      color: GAME_CONFIG.colors.accent,
      backgroundColor: '#6c5ce7aa',
      padding: { x: 10, y: 5 },
    });
    this.levelText.setScrollFactor(0);
    this.levelText.setDepth(100);

    // 经验值进度条背景
    this.expBarBg = this.scene.add.rectangle(30, 105, 150, 10, 0x333333);
    this.expBarBg.setOrigin(0, 0.5);
    this.expBarBg.setScrollFactor(0);
    this.expBarBg.setDepth(100);

    // 经验值进度条
    this.expBar = this.scene.add.rectangle(30, 105, 1, 10, GAME_CONFIG.colors.accent);
    this.expBar.setOrigin(0, 0.5);
    this.expBar.setScrollFactor(0);
    this.expBar.setDepth(100);

    console.log('【经验条创建】width:', this.expBar.width);
  console.log('【经验条创建】displayWidth:', this.expBar.displayWidth);
  console.log('【经验条创建】visible:', this.expBar.visible);
  console.log('【经验条创建】alpha:', this.expBar.alpha);

    // 经验值文本
    this.expText = this.scene.add.text(30, 115, '0/50', {
      fontSize: '14px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff',
    });
    this.expText.setOrigin(0, 0);
    this.expText.setScrollFactor(0);
    this.expText.setDepth(100);
  }

  /**
   * 创建波次显示
   */
  createWaveDisplay() {
    this.waveText = this.scene.add.text(
      this.scene.game.config.width / 2,
      30,
      '波次: 1',
      {
        fontSize: '22px',
        fontFamily: 'Arial, sans-serif',
        color: GAME_CONFIG.colors.primary,
        backgroundColor: '#000000aa',
        padding: { x: 15, y: 5 },
      }
    );
    this.waveText.setOrigin(0.5, 0);
    this.waveText.setScrollFactor(0);
    this.waveText.setDepth(100);
  }

  /**
   * 更新生命值显示
   * @param {number} health - 当前生命值
   * @param {number} maxHealth - 最大生命值
   */
  updateHealth(health, maxHealth) {
    this.healthText.setText(`生命: ${health}/${maxHealth}`);
    this.healthIcon.setText(health > 50 ? '❤️' : '💔');
  }

  /**
   * 更新分数显示
   * @param {number} score - 当前分数
   */
  updateScore(score) {
    this.scoreText.setText(`分数: ${score}`);
  }

  /**
   * 更新等级和经验显示
   * @param {number} level - 当前等级
   * @param {number} currentExp - 当前经验值
   * @param {number} expToNext - 升级所需经验
   */
  updateLevel(level, currentExp, expToNext) {
    console.log('【更新前】width:', this.expBar.width, 'displayWidth:', this.expBar.displayWidth);
    this.levelText.setText(`Lv.${level}`);

    // 更新经验条长度（使用displayWidth确保视觉更新）
    const progress = currentExp / expToNext;
    this.expBar.width = 150 * progress;
    console.log('【更新后】width:', this.expBar.width, 'displayWidth:', this.expBar.displayWidth);
    console.log('【更新后】实际显示宽度:', this.expBar.displayWidth * this.expBar.scaleX);

    this.expText.setText(`${currentExp}/${expToNext}`);
  }

  /**
   * 更新波次显示
   * @param {number} wave - 当前波次
   */
  updateWave(wave) {
    this.waveText.setText(`波次: ${wave}`);
  }

  /**
   * 创建天赋冷却显示
   */
  createTalentDisplay() {
    const screenWidth = this.scene.game.config.width;
    const screenHeight = this.scene.game.config.height;

    // 天赋名称和状态文本（底部中央）
    this.talentText = this.scene.add.text(
      100,
      180,
      '[Q] 技能: 就绪',
      {
        fontSize: '18px',
        fontFamily: 'Arial, sans-serif',
        color: '#00ff00',
        backgroundColor: '#000000aa',
        padding: { x: 12, y: 6 },
      }
    );
    this.talentText.setOrigin(0.5);
    this.talentText.setScrollFactor(0);
    this.talentText.setDepth(100);

    // 冷却进度条背景
    this.talentBarBg = this.scene.add.rectangle(
      20,
      200,
      120, 8, 0x333333
    );
    this.talentBarBg.setOrigin(0, 0.5);
    this.talentBarBg.setScrollFactor(0);
    this.talentBarBg.setDepth(100);

    // 冷却进度条
    this.talentBar = this.scene.add.rectangle(
      20,
      200,
      120, 8, 0x00ff00
    );
    this.talentBar.setOrigin(0, 0.5);
    this.talentBar.setScrollFactor(0);
    this.talentBar.setDepth(100);
  }

  /**
   * 更新天赋冷却显示
   * @param {Object} talentSystem - 天赋系统实例
   */
  updateTalent(talentSystem) {
    if (!talentSystem) {
      // 没有天赋系统时隐藏UI
      if (this.talentText && this.talentText.visible) {
        this.talentText.setVisible(false);
        this.talentBarBg.setVisible(false);
        this.talentBar.setVisible(false);
      }
      return;
    }

    const name = talentSystem.talentConfig.name;
    const progress = talentSystem.getCooldownProgress();
    const seconds = talentSystem.getCooldownSeconds();

    if (talentSystem.isActive) {
      // 天赋激活中
      this.talentText.setText(`[Q] ${name}: 激活中!`);
      this.talentText.setColor('#ffdd57');
      this.talentBar.setSize(120, 8);
      this.talentBar.fillColor = 0xffdd57;
    } else if (talentSystem.cooldownRemaining > 0) {
      // 冷却中
      this.talentText.setText(`[Q] ${name}: ${seconds.toFixed(1)}秒`);
      this.talentText.setColor('#ff6b6b');
      this.talentBar.setSize(120 * progress, 8);
      this.talentBar.fillColor = 0xff6b6b;
    } else {
      // 可使用
      this.talentText.setText(`[Q] ${name}: 就绪`);
      this.talentText.setColor('#00ff00');
      this.talentBar.setSize(120, 8);
      this.talentBar.fillColor = 0x00ff00;
    }
  }

  /**
   * 隐藏HUD
   */
  hide() {
    this.healthText.setVisible(false);
    this.healthIcon.setVisible(false);
    this.scoreText.setVisible(false);
    this.levelText.setVisible(false);
    this.expBarBg.setVisible(false);
    this.expBar.setVisible(false);
    this.expText.setVisible(false);
    this.waveText.setVisible(false);
    this.talentText.setVisible(false);
    this.talentBarBg.setVisible(false);
    this.talentBar.setVisible(false);
  }

  /**
   * 显示HUD
   */
  show() {
    this.healthText.setVisible(true);
    this.healthIcon.setVisible(true);
    this.scoreText.setVisible(true);
    this.levelText.setVisible(true);
    this.expBarBg.setVisible(true);
    this.expBar.setVisible(true);
    this.expText.setVisible(true);
    this.waveText.setVisible(true);
    this.talentText.setVisible(true);
    this.talentBarBg.setVisible(true);
    this.talentBar.setVisible(true);
  }

  /**
   * 销毁HUD
   */
  destroy() {
    this.healthText.destroy();
    this.healthIcon.destroy();
    this.scoreText.destroy();
    this.levelText.destroy();
    this.expBarBg.destroy();
    this.expBar.destroy();
    this.expText.destroy();
    this.waveText.destroy();
    this.talentText.destroy();
    this.talentBarBg.destroy();
    this.talentBar.destroy();
  }
}