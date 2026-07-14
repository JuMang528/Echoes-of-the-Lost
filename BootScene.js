import Phaser from 'phaser';
import { CHARACTERS, CHARACTER_IDS, ENEMIES, ENEMY_IDS } from '../config/index.js';
import { audioManager } from '../audio/index.js';

/**
 * 启动场景 - 加载游戏资源
 */
export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload() {
    // 【资源验证】加载完成后验证图片尺寸
    this.load.on('filecomplete', (key, type, data) => {
      // 只验证图片类型
      if (type === 'image') {
        const texture = this.textures.get(key);
        if (texture && texture.source && texture.source[0]) {
          const width = texture.source[0].width;
          const height = texture.source[0].height;

          // 检查图片尺寸是否合理
          if (width > 2048 || height > 2048) {
            console.warn(`【资源警告】图片 ${key} 尺寸过大：${width}×${height}px，建议不超过 2048px`);
          }
          if (width < 128 || height < 128) {
            console.warn(`【资源警告】图片 ${key} 尺寸过小：${width}×${height}px，建议至少 128px`);
          }

          // 验证角色配置是否包含尺寸设置
          CHARACTER_IDS.forEach(charId => {
            const config = CHARACTERS[charId];
            // 检查是否是 portrait 图片
            if (key === `portrait_${charId}`) {
              if (!config.displaySize || !config.hitbox) {
                console.warn(`【配置警告】角色 ${charId} 缺少 displaySize 或 hitbox 配置，可能导致显示异常`);
              } else {
                console.log(`【资源验证】角色 ${charId} 配置正常：displaySize=${config.displaySize.width}×${config.displaySize.height}, hitbox=${config.hitbox.width}×${config.hitbox.height}`);
              }
            }
          });

          // 【新增】验证敌人配置是否包含尺寸设置
          ENEMY_IDS.forEach(enemyId => {
            const config = ENEMIES[enemyId];
            // 检查是否是 portrait 图片
            if (key === `portrait_${enemyId}`) {
              if (!config.displaySize || !config.hitbox) {
                console.warn(`【配置警告】敌人 ${enemyId} 缺少 displaySize 或 hitbox 配置，可能导致显示异常`);
              } else {
                console.log(`【资源验证】敌人 ${enemyId} 配置正常：displaySize=${config.displaySize.width}×${config.displaySize.height}, hitbox=${config.hitbox.width}×${config.hitbox.height}`);
              }
            }
          });
        }
      }
    });

    // 【角色图片加载】加载角色头像和游戏内角色图片
    CHARACTER_IDS.forEach(id => {
      const config = CHARACTERS[id];
      // 加载角色头像图片（用于角色选择界面）
      if (config.avatar) {
        this.load.image(`avatar_${id}`, `asset/character/${config.avatar}.png`);
      }
      // 加载角色游戏内图片（用于实际游戏中的玩家飞机）
      if (config.portrait) {
        this.load.image(`portrait_${id}`, `asset/character/${config.portrait}.png`);
      }
    });

    // 【新增】敌人图片加载
    ENEMY_IDS.forEach(id => {
      const config = ENEMIES[id];
      // 加载敌人图片（用于游戏中敌机显示）
      if (config.portrait) {
        // 根据敌人类型映射图片文件名（注意：文件名是 baisc 不是 basic）
        const imageFile = config.portrait === 'basic' ? 'baisc' :
                         config.portrait === 'elite' ? '精英敌人' : config.portrait;
        this.load.image(`portrait_${id}`, `asset/enemy/${imageFile}.png`);
      }
    });
  }

  create() {
    // 初始化音频系统（需要用户交互，这里先初始化但不播放）
    audioManager.init();

    // 创建后备图形资源（如果图片加载失败，使用代码生成的图形）
    this.createFallbackGraphics();

    // 跳转到主菜单场景
    this.scene.start('MenuScene');
  }

  /**
   * 创建后备图形资源（当图片加载失败时使用）
   */
  createFallbackGraphics() {
    // 【阶段4】为每个角色生成不同颜色的三角形纹理
    CHARACTER_IDS.forEach(id => {
      const config = CHARACTERS[id];
      const textureKey = `player_${id}`;
      const color = config.color || 0x00cec9;

      const graphics = this.make.graphics({ x: 0, y: 0, add: false });
      graphics.fillStyle(color, 1);
      graphics.fillTriangle(25, 0, 0, 50, 50, 50);
      graphics.generateTexture(textureKey, 50, 50);
    });

    // 默认玩家纹理（兼容旧逻辑）
    const playerGraphics = this.make.graphics({ x: 0, y: 0, add: false });
    playerGraphics.fillStyle(0x00cec9, 1); // 青色
    playerGraphics.fillTriangle(25, 0, 0, 50, 50, 50);
    playerGraphics.generateTexture('player', 50, 50);

    // 敌人飞机（简单形状）
    const enemyGraphics = this.make.graphics({ x: 0, y: 0, add: false });
    enemyGraphics.fillStyle(0xff6b6b, 1); // 红色
    enemyGraphics.fillRect(10, 10, 30, 30);
    enemyGraphics.generateTexture('enemy', 50, 50);

    // 子弹（简单圆形）
    const bulletGraphics = this.make.graphics({ x: 0, y: 0, add: false });
    bulletGraphics.fillStyle(0xffffff, 1);
    bulletGraphics.fillCircle(8, 8, 8);
    bulletGraphics.generateTexture('bullet', 16, 16);

    // 爆炸效果（简单圆形扩散）
    const explosionGraphics = this.make.graphics({ x: 0, y: 0, add: false });
    explosionGraphics.fillStyle(0xffd700, 1);
    explosionGraphics.fillCircle(20, 20, 20);
    explosionGraphics.generateTexture('explosion', 40, 40);
  }
}