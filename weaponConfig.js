/**
 * 武器技能配置文件
 * 只保留4种武器：基础炮、追踪导弹、辅助无人机、减速力场
 */

export const WEAPONS = {
  // 1. 基础武器（保留）
  BASIC: {
    id: 'basic',
    name: '基础炮',
    description: '单发子弹，基础武器',
    type: 'weapon',
    damage: 20,
    fireRate: 300,        // 射击间隔（毫秒）
    bulletType: 'normal',
    bulletSpeed: 700,
    bulletCount: 2,       // 子弹数量（受道具影响）
    bulletSpread: 0,     // 【BUG修复】子弹扇形角度（度），多发子弹并排发射
    maxLevel: 3,
    levelScaling: {
      damage: 0.1,        // 每级伤害+10%
      fireRate: -0.05,    // 每级射速+5%（间隔减少）
    },
    iconColor: '#00cec9',
  },

  // 2. 追踪导弹（保留）
  MISSILE: {
    id: 'missile',
    name: '追踪导弹',
    description: '发射追踪敌人的导弹',
    type: 'weapon',
    damage: 15,
    fireRate: 400,
    bulletType: 'missile',
    bulletSpeed: 600,
    bulletCount: 2,       // 子弹数量（受道具影响）
    bulletSpread: 45,     // 【BUG修复】子弹扇形角度（度），追踪导弹角度较小
    homing: true,         // 追踪属性
    maxLevel: 3,
    levelScaling: {
      damage: 0.15,       // 每级伤害+15%
      bulletSpeed: 0.1,   // 每级速度+10%
    },
    iconColor: '#6c5ce7',
  },

  // 3. 辅助无人机（新增）
  DRONE: {
    id: 'drone',
    name: '辅助无人机',
    description: '在玩家四周部署无人机，自动射击敌人',
    type: 'weapon',
    damage: 10,
    fireRate: 800,        // 无人机射击间隔
    bulletType: 'drone_bullet',
    bulletSpeed: 500,
    bulletCount: 1,
    droneCount: 1,        // 初始无人机数量：1个（前方）
    maxLevel: 3,
    levelScaling: {
      damage: 0.1,        // 每级伤害+10%
      droneCount: 1,      // 每级增加1个无人机
    },
    // 无人机位置配置（相对于玩家位置）
    dronePositions: {
      1: [{ x: 0, y: -50 }],                                              // Lv.1：前方1个
      2: [{ x: 0, y: -50 }, { x: -60, y: 0 }],                            // Lv.2：前+左
      3: [{ x: 0, y: -50 }, { x: -60, y: 0 }, { x: 60, y: 0 }],           // Lv.3：前+左+右
    },
    iconColor: '#a29bfe',
  },

  // 4. 减速力场（新增）
  SLOW_FIELD: {
    id: 'slow_field',
    name: '减速力场',
    description: '生成减速力场，降低范围内敌人速度',
    type: 'weapon',
    damage: 0,            // 无直接伤害
    fireRate: 0,          // 持续生效，无射击间隔
    radius: 150,          // 力场半径（像素）
    slowFactor: 0.8,      // 减速比例（0.5=速度减半）
    duration: 0,          // 持续时间（0=永久生效）
    maxLevel: 3,
    levelScaling: {
      radius: 0.2,        // 每级范围+20%
      slowFactor: 0.1,    // 每级减速效果+10%（0.6, 0.7, 0.8）
    },
    iconColor: '#74b9ff',
  },
};

// 导出武器ID列表（用于遍历）
export const WEAPON_IDS = Object.keys(WEAPONS);