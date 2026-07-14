import Phaser from 'phaser';
import { GAME_CONFIG } from '../config/index.js';
import { Player, Enemy, Bullet } from '../entities/index.js';
import {
  InputSystem,
  CollisionSystem,
  WaveSystem,
  UpgradeSystem,
} from '../systems/index.js';
import { HUD, SettingsPanel } from '../ui/index.js';
import { ObjectPool } from '../utils/index.js';
import { audioManager } from '../audio/index.js';

/**
 * 主游戏场景 - 核心游戏逻辑
 */
export class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
  }

  init(data) {
    // 游戏状态
    this.score = 0;
    this.level = 1;
    this.currentExp = 0;
    this.expToNextLevel = GAME_CONFIG.upgrade.baseExpToLevel;
    this.gameTime = 0;
    this.isGameOver = false;

    // 【BUG修复】升级队列：记录需要处理的升级次数
    this.pendingLevelUps = 0;

    // 【阶段4】接收角色ID
    this.characterId = data?.characterId || 'player';
  }

  create() {
    // 停止菜单背景音乐，播放游戏背景音乐
    audioManager.stopBGM();
    audioManager.playGameBGM();

    // 创建背景
    this.createBackground();

    // 游戏是否暂停
    this.isPaused = false;

    // 创建玩家（传入角色ID）
    this.player = new Player(
      this,
      this.game.config.width / 2,
      this.game.config.height - 100,
      this.characterId
    );

    // 创建子弹组（使用对象池）
    // 【性能优化】Phaser Arcade Physics最多支持200-300物理体
    // 计算：4武器 × 8子弹 × 飞行期间储备(约1.2秒) × 射击间隔200ms ≈ 需要200+
    this.playerBullets = this.physics.add.group({
      classType: Bullet,
      maxSize: 300,  // 增加到Phaser推荐上限，支持大量子弹场景
      runChildUpdate: true,// 开启子对象更新，允许调用自己的update方法
    });

    this.enemyBullets = this.physics.add.group({
      classType: Bullet,
      maxSize: 100,  // 增加敌人子弹池容量
      runChildUpdate: true,
    });

    // 创建敌人组（使用对象池）
    this.enemies = this.physics.add.group({
      classType: Enemy,
      maxSize: 30,
      runChildUpdate: true,
    });
    

    // 创建敌人对象池
    this.enemiesPool = new ObjectPool(this, Enemy, this.enemies, 30);

    // 初始化游戏系统
    this.inputSystem = new InputSystem(this);
    this.collisionSystem = new CollisionSystem(this);
    this.waveSystem = new WaveSystem(this);
    this.upgradeSystem = new UpgradeSystem(this);

    // 设置碰撞系统
    this.collisionSystem.setup();

    // 创建HUD
    this.hud = new HUD(this);
    console.log('【HUD创建】对象:', this.hud);
    console.log('【HUD方法】updateLevel:', typeof this.hud.updateLevel);

    // 创建暂停提示文本（初始隐藏）
    this.pauseText = this.add.text(
      this.game.config.width / 2,
      this.game.config.height / 2 - 60,
      '游戏暂停',
      {
        fontSize: '48px',
        fontFamily: 'Arial, sans-serif',
        color: '#ffffff',
        backgroundColor: '#000000aa',
        padding: { x: 30, y: 20 },
        align: 'center',
      }
    );
    this.pauseText.setOrigin(0.5);
    this.pauseText.setScrollFactor(0);
    this.pauseText.setDepth(200);
    this.pauseText.setVisible(false);

    // 暂停时继续按钮
    this.resumeButton = this.add.text(
      this.game.config.width / 2,
      this.game.config.height / 2 + 20,
      '继续游戏',
      {
        fontSize: '32px',
        fontFamily: 'Arial, sans-serif',
        color: '#ffffff',
        backgroundColor: GAME_CONFIG.colors.success,
        padding: { x: 25, y: 12 },
      }
    );
    this.resumeButton.setOrigin(0.5);
    this.resumeButton.setScrollFactor(0);
    this.resumeButton.setDepth(200);
    this.resumeButton.setInteractive({ useHandCursor: true });
    this.resumeButton.setVisible(false);

    this.resumeButton.on('pointerover', () => {
      audioManager.playClick();
      this.resumeButton.setScale(1.05);
    });

    this.resumeButton.on('pointerout', () => {
      this.resumeButton.setScale(1);
    });

    this.resumeButton.on('pointerdown', () => {
      audioManager.playClick();
      this.togglePause();
    });

    // 暂停时设置按钮
    this.settingsButtonPause = this.add.text(
      this.game.config.width / 2,
      this.game.config.height / 2 + 80,
      '系统设置',
      {
        fontSize: '24px',
        fontFamily: 'Arial, sans-serif',
        color: '#ffffff',
        backgroundColor: '#000000aa',
        padding: { x: 20, y: 10 },
      }
    );
    this.settingsButtonPause.setOrigin(0.5);
    this.settingsButtonPause.setScrollFactor(0);
    this.settingsButtonPause.setDepth(200);
    this.settingsButtonPause.setInteractive({ useHandCursor: true });
    this.settingsButtonPause.setVisible(false);

    this.settingsButtonPause.on('pointerover', () => {
      audioManager.playClick();
      this.settingsButtonPause.setStyle({
        backgroundColor: GAME_CONFIG.colors.secondary,
      });
    });

    this.settingsButtonPause.on('pointerout', () => {
      this.settingsButtonPause.setStyle({ backgroundColor: '#000000aa' });
    });

    this.settingsButtonPause.on('pointerdown', () => {
      audioManager.playClick();
      this.showSettingsInPause();
    });

    // 设置游戏时间计时器
    this.gameTimeText = this.add.text(30, 140, '时间: 0秒', {
      fontSize: '16px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff',
    });
    this.gameTimeText.setScrollFactor(0);
    this.gameTimeText.setDepth(100);

    // 时间计时器（每秒更新）
    this.time.addEvent({
      delay: 1000,
      callback: () => {
        if (!this.isGameOver && !this.isPaused) {
          this.gameTime++;
          this.gameTimeText.setText(`时间: ${this.gameTime}秒`);
        }
      },
      loop: true,
    });

  }

  /**
   * 切换游戏暂停状态
   */
  togglePause() {
    this.isPaused = !this.isPaused;

    if (this.isPaused) {
      this.physics.pause();
      this.pauseText.setVisible(true);
      this.resumeButton.setVisible(true);
      this.settingsButtonPause.setVisible(true);
    } else {
      this.physics.resume();
      this.pauseText.setVisible(false);
      this.resumeButton.setVisible(false);
      this.settingsButtonPause.setVisible(false);

      // 关闭设置面板（如果存在）
      if (this.settingsPanel) {
        this.settingsPanel.close();
        this.settingsPanel = null;
      }
    }
  }

  /**
   * 在暂停时显示设置面板
   */
  showSettingsInPause() {
    if (this.settingsPanel) {
      this.settingsPanel.close();
      this.settingsPanel = null;
    } else {
      this.settingsPanel = new SettingsPanel(
        this,
        this.game.config.width / 2,
        this.game.config.height / 2,
        () => {
          this.settingsPanel = null;
        }
      );
    }
  }

  update(time, delta) {
    if (this.isGameOver) return;

     // 无论是否暂停，都先检测 P 键
    if (this.inputSystem.isPauseJustPressed()) {
    this.togglePause();
  }

    // 暂停时：不更新玩家、波次、敌人
    if (this.isPaused) return;

    // 【阶段4】检测天赋键
    if (this.inputSystem.isTalentPressed()) {
      this.player.useTalent();
    }

    // 更新玩家
    this.player.update(time, delta, this.inputSystem);

    // 【阶段4】更新天赋系统
    if (this.player.talentSystem) {
      this.player.talentSystem.update(delta);
    }

    // 【阶段4】更新天赋UI显示
    this.hud.updateTalent(this.player.talentSystem);

    // 更新波次系统
    this.waveSystem.update(time, delta);

    // 更新所有活动的敌人
    this.enemies.getChildren().forEach(enemy => {
      if (enemy.active) {
        enemy.update(time, delta);
      }
    });
  }

  /**
   * 创建背景
   */
  createBackground() {
    // 深色背景
    this.cameras.main.setBackgroundColor(GAME_CONFIG.backgroundColor);

    // 星空粒子
    for (let i = 0; i < 80; i++) {
      const x = Phaser.Math.Between(0, this.game.config.width);
      const y = Phaser.Math.Between(0, this.game.config.height);
      const size = Phaser.Math.Between(1, 2);
      const alpha = Phaser.Math.FloatBetween(0.2, 0.5);
      const star = this.add.circle(x, y, size, 0xffffff, alpha);

      // 星星向下移动
      this.tweens.add({
        targets: star,
        y: this.game.config.height + 10,
        duration: Phaser.Math.Between(3000, 6000),
        repeat: -1,
        onRepeat: () => {
          star.y = -10;
          star.x = Phaser.Math.Between(0, this.game.config.width);
        },
      });
    }
  }

  /**
   * 增加分数
   * @param {number} points - 分数值
   */
  addScore(points) {
    this.score += points;
    this.hud.updateScore(this.score);
  }

  /**
   * 增加经验值
   * @param {number} exp - 经验值
   */
  addExp(exp) {
    this.currentExp += exp;

    // 播放拾取音效
    audioManager.playPowerUp();

    // 检查是否升级
    if (this.currentExp >= this.expToNextLevel) {
      this.levelUp();
    }

    // 更新HUD显示
    console.log('UI马上更新')
    this.hud.updateLevel(this.level, this.currentExp, this.expToNextLevel);
    console.log('UI更新完成');
  }

  /**
   * 升级处理（使用升级队列处理多次升级）
   */
  levelUp() {
    // 扣除当前经验
    this.currentExp -= this.expToNextLevel;

    // 提升等级
    this.level++;

    // 计算下一级所需经验（递增）
    this.expToNextLevel = Math.floor(
      GAME_CONFIG.upgrade.baseExpToLevel * Math.pow(GAME_CONFIG.upgrade.expMultiplier, this.level - 1)
    );

    // 【BUG修复】累加升级队列
    this.pendingLevelUps++;

    // 检查是否还有剩余经验可以再次升级（但不立即处理，而是累加到队列）
    if (this.currentExp >= this.expToNextLevel) {
      this.levelUp();  // 递归累加升级次数
    } else {
      // 经验不足，开始处理升级队列
      this.processNextLevelUp();
    }
  }

  /**
   * 【BUG修复】处理下一个升级
   */
  processNextLevelUp() {
    if (this.pendingLevelUps > 0) {
      this.pendingLevelUps--;

      // 播放升级音效
      audioManager.playLevelUp();

      // 【BUG修复】检查是否成功显示升级界面
      const success = this.upgradeSystem.showUpgradeSelection();

      if (!success) {
        // 升级池为空，无法显示界面，继续处理下一个升级

        this.processNextLevelUp();  // 递归处理下一个升级
      }
    } else {
      // 所有升级都已处理完毕，恢复游戏场景
      this.scene.resume('GameScene');
    }
  }

  /**
   * 创建爆炸效果
   * @param {number} x - X坐标
   * @param {number} y - Y坐标
   */
  createExplosion(x, y) {
    // 播放爆炸音效
    audioManager.playExplosion();

    const explosion = this.add.sprite(x, y, 'explosion');
    explosion.setScale(0.5);

    // 爆炸扩散动画
    this.tweens.add({
      targets: explosion,
      scale: 1.5,
      alpha: 0,
      duration: 300,
      onComplete: () => {
        explosion.destroy();
      },
    });

    // 屏幕轻微震动
    this.cameras.main.shake(50, 0.005);
  }

  /**
   * 玩家死亡处理
   */
  onPlayerDeath() {
    this.isGameOver = true;

    // 停止背景音乐，播放游戏结束音效
    audioManager.stopBGM();
    audioManager.playGameOver();

    // 保存最高分
    const highScore = localStorage.getItem('highScore') || 0;
    if (this.score > highScore) {
      localStorage.setItem('highScore', this.score);
    }

    // 跳转到游戏结束场景
    this.scene.start('GameOverScene', {
      score: this.score,
      gameTime: this.gameTime,
      level: this.level,
      wave: this.waveSystem.getCurrentWave(),
    });
  }

  /**
   * 重置游戏（重新开始）
   */
  resetGame() {
    // 重置游戏状态
    this.score = 0;
    this.level = 1;
    this.currentExp = 0;
    this.expToNextLevel = GAME_CONFIG.upgrade.baseExpToLevel;
    this.gameTime = 0;
    this.isGameOver = false;

    // 重置玩家
    this.player.reset();

    // 重置波次系统
    this.waveSystem.reset();

    // 清空所有敌人
    this.enemies.getChildren().forEach(enemy => {
      enemy.deactivate();
    });

    // 清空所有子弹
    this.playerBullets.getChildren().forEach(bullet => {
      bullet.deactivate();
    });

    this.enemyBullets.getChildren().forEach(bullet => {
      bullet.deactivate();
    });

    // 更新HUD
    this.hud.updateScore(0);
    this.hud.updateLevel(1, 0, GAME_CONFIG.upgrade.baseExpToLevel);
    this.hud.updateWave(1);
    this.hud.updateHealth(this.player.maxHealth, this.player.maxHealth);
  }
}