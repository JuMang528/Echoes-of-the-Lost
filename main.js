import Phaser from 'phaser';
import { GAME_CONFIG } from './config/index.js';
import { BootScene, MenuScene, GameScene, UpgradeScene, GameOverScene } from './scenes/index.js';

/**
 * 游戏配置
 */
const config = {
  type: Phaser.AUTO, // 自动选择 WebGL 或 Canvas
  width: GAME_CONFIG.width,
  height: GAME_CONFIG.height,
  parent: 'game-container', // DOM 容器
  backgroundColor: GAME_CONFIG.backgroundColor,

  // 物理引擎配置
  physics: {
    default: 'arcade',
    arcade: {
      gravity: GAME_CONFIG.physics.gravity,
      debug: GAME_CONFIG.physics.debug,
    },
  },

  // 场景配置
  scene: [BootScene, MenuScene, GameScene, UpgradeScene, GameOverScene],

  // 渲染配置
  render: {
    pixelArt: false, // 不使用像素艺术模式
    antialias: true, // 抗锯齿
  },

  // 输入配置
  input: {
    keyboard: true,
    mouse: true,
    touch: true,
  },
};

/**
 * 创建游戏实例
 */
const game = new Phaser.Game(config);

// 游戏加载完成后的回调
window.addEventListener('load', () => {
  console.log('飞机大战肉鸽游戏已启动！');
  console.log('使用 WASD 或方向键移动，自动射击');
  console.log('击杀敌人获得经验，升级时选择武器和道具');
});