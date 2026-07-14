import { ENEMIES, ENEMY_IDS } from '../config/index.js';
import { MathUtils } from '../utils/index.js';
import { GAME_CONFIG } from '../config/gameConfig.js';
import { audioManager } from '../audio/index.js';

/**
 * 波次生成系统 - 管理敌人的波次生成
 */
export class WaveSystem {
  /**
   * 创建波次系统
   * @param {Phaser.Scene} scene - Phaser场景
   */
  constructor(scene) {
    this.scene = scene;

    // 波次属性
    this.currentWave = 1;
    this.enemiesSpawned = 0;// 已生成的敌人数量
    this.enemiesKilled = 0;// 已击杀的敌人数量
    this.enemiesProcessed = 0; // 已处理的敌人（包括击杀和离开）
    this.enemiesToSpawn = GAME_CONFIG.wave.initialEnemies;

    // 生成计时器
    this.spawnTimer = 0;
    this.spawnInterval = GAME_CONFIG.wave.spawnInterval;
    this.minSpawnInterval = GAME_CONFIG.wave.minSpawnInterval;

    // 难度系数
    this.difficultyMultiplier = 1;
  }

  /**
   * 更新波次系统
   * @param {number} time - 当前时间
   * @param {number} delta - 时间增量
   */
  update(time, delta) {
    this.spawnTimer += delta;

    // 如果达到生成间隔且还有敌人需要生成
    if (this.spawnTimer >= this.spawnInterval && this.enemiesSpawned < this.enemiesToSpawn) {
      this.spawnEnemy();
      this.spawnTimer = 0;
    }

    // 检查是否波次完成（所有敌人都已处理）
    if (this.enemiesProcessed >= this.enemiesToSpawn && this.enemiesSpawned >= this.enemiesToSpawn) {
      this.nextWave();
    }
  }

  /**
   * 生成一个敌人
   */
  spawnEnemy() {
    // 根据当前波次和难度随机选择敌人类型
    const enemyType = this.getRandomEnemyType();

    // 随机X位置
    const x = MathUtils.randomInt(100, this.scene.game.config.width - 100);
    const y = -50;

    // 从对象池获取敌人
    const enemy = this.scene.enemiesPool.spawn(x, y, enemyType);

    if (enemy) {
      enemy.spawn(enemyType);
      this.enemiesSpawned++;
    }
  }

  /**
   * 根据权重和波次随机选择敌人类型
   * @returns {string} 敌人类型ID
   */
  getRandomEnemyType() {
    // 随着波次增加，增加大型敌人的概率
    const availableEnemies = [];

    ENEMY_IDS.forEach(id => {
      const enemyConfig = ENEMIES[id];
      let weight = enemyConfig.spawnWeight;

      // 波次越高，大型敌人权重增加
      if (id === 'LARGE' && this.currentWave >= 3) {
        weight += Math.floor(this.currentWave / 2);
      }

      // 根据难度调整权重
      weight *= this.difficultyMultiplier;

      availableEnemies.push({
        id,
        weight,
      });
    });

    // 使用加权随机选择
    const selected = MathUtils.weightedRandom(availableEnemies, 'weight');
    return selected.id;
  }

  /**
   * 进入下一波
   */
  nextWave() {
    // 播放波次开始音效
    audioManager.playWaveStart();

    this.currentWave++;
    this.enemiesSpawned = 0;
    this.enemiesKilled = 0;
    this.enemiesProcessed = 0;

    // 每波增加敌人数量
    this.enemiesToSpawn = GAME_CONFIG.wave.initialEnemies + this.currentWave * GAME_CONFIG.wave.enemyIncrement;

    // 减少生成间隔（加快生成速度）
    this.spawnInterval = Math.max(
      this.minSpawnInterval,
      GAME_CONFIG.wave.spawnInterval - (this.currentWave * 50)
    );

    // 增加难度系数
    this.difficultyMultiplier += 0.05;

    // 更新HUD显示当前波次
    if (this.scene.hud) {
      this.scene.hud.updateWave(this.currentWave);
    }
  }

  /**
   * 敌人被击杀时的回调
   */
  onEnemyKilled() {
    this.enemiesKilled++;
    this.enemiesProcessed++; // 击杀也计入已处理
  }

  /**
   * 敌人离开屏幕时的回调
   */
  onEnemyRemoved() {
    this.enemiesProcessed++; // 离开屏幕计入已处理，但不计入击杀
  }

  /**
   * 获取当前波次
   * @returns {number}
   */
  getCurrentWave() {
    return this.currentWave;
  }

  /**
   * 获取击杀的敌人数量
   * @returns {number}
   */
  getEnemiesKilled() {
    return this.enemiesKilled;
  }

  /**
   * 重置波次系统（重新开始游戏）
   */
  reset() {
    this.currentWave = 1;
    this.enemiesSpawned = 0;
    this.enemiesKilled = 0;
    this.enemiesProcessed = 0;
    this.enemiesToSpawn = GAME_CONFIG.wave.initialEnemies;
    this.spawnTimer = 0;
    this.spawnInterval = GAME_CONFIG.wave.spawnInterval;
    this.difficultyMultiplier = 1;
  }
}