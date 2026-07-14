// 游戏基础配置
export const GAME_CONFIG = {
  width: 1280,
  height: 720,
  backgroundColor: '#1a1a2e',

  // 玩家全局配置（不包括角色专属属性）
  player: {
    maxWeapons: 4,           // 武器容量上限（全局配置）
    maxItems: 4,             // 道具容量上限（全局配置）
    invincibleTime: 1000,    // 受伤后无敌时间（毫秒）
  },

  // 升级系统
  upgrade: {
    baseExpToLevel: 60,
    expMultiplier: 1.1,
    upgradeOptions: 3,
  },

  // 波次系统
  wave: {
    initialEnemies: 10,       // 初始敌人数量
    enemyIncrement: 3,       // 每个波次增加的敌人数量
    spawnInterval: 3000,     // 敌人生成间隔（毫秒）
    minSpawnInterval: 500,   // 最小敌人生成间隔（毫秒）
  },

  // 物理配置
  physics: {
    gravity: { y: 0 },
    debug: false,
  },

  // UI颜色
  colors: {
    primary: '#6c5ce7',
    secondary: '#a29bfe',
    accent: '#00cec9',
    danger: '#ff6b6b',
    warning: '#feca57',
    success: '#26de81',
    gold: '#ffd700',
  },
};