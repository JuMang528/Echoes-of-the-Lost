/**
 * 角色配置文件
 * 定义每个角色的完整属性和天赋
 */

export const CHARACTERS = {
  // 【阶段2临时方案】默认角色配置（用于测试）
  // 后续阶段4会改为从角色选择系统读取
  // player: {
  //   id: 'default_player',
  //   name: '默认测试角色',
  //   description: '阶段2测试用的临时角色配置',

  //   // 基础属性
  //   maxHealth: 100,        // 生命值
  //   speed: 300,            // 移动速度

  //   // 倍率属性（初始为1.0，通过道具增加）
  //   damageMultiplier: 2.0, // 伤害倍率
  //   fireRateMultiplier: 0.8,// 【数值调整】攻速倍率初始值0.8（射速下限0.2，最快5倍）
  //   // 【数值调整】子弹数量初始值改为1颗，配合道具+2后达到3颗上限
  //   bulletCount: 1,
  //   // 初始武器
  //   initialWeapon: 'BASIC',

  //   // 天赋（临时空配置）
  //   talent: null,
  // },
  // 角色1：千早爱音
  CHARACTER_1: {
    id: 'Anon',
    name: '千早爱音',
    description: '擅长高速移动和快速射击的角色',

    // 完整属性定义（与默认角色格式一致）
    maxHealth: 100,        // 生命值
    speed: 300,            // 移动速度
    damageMultiplier: 1.0, // 伤害倍率
    fireRateMultiplier: 1, // 攻速倍率
    bulletCount: 1,        // 子弹数量

    // 初始武器
    initialWeapon: 'BASIC',

    // 天赋：羽丘跑女（主动技能）
    talent: {
      id: 'feather_run',
      name: '羽丘跑女',
      description: '开启后攻速与移速翻倍，持续3秒',
      cooldown: 10000,    // 冷却时间15秒
      effect: 'speed_boost',
      duration: 5000,     // 持续时间3秒
      value: {
        fireRateMultiplier: 0.5,  // 射速翻倍（间隔减半）
        speedMultiplier: 2.0,      // 移速翻倍
      },
    },

    // 外观
    color: 0x00cec9,
    avatar: 'ano',      // 角色头像图片：asset/character/ano.png
    portrait: 'ano',    // 游戏内角色图片：asset/character/ano.png
    displaySize: { width: 150, height: 150 },  // 游戏内显示尺寸（像素）
    hitbox: { width: 110, height: 110 },       // 碰撞体尺寸（像素）
  },

  // 角色2：
  CHARACTER_2: {
    id: 'soyo',
    name: '长崎素世',
    description: '擅长防御和续航的角色',

    // 完整属性定义
    maxHealth: 150,       // 更高生命值
    speed: 280,           // 略慢移速
    damageMultiplier: 1.0, // 较低伤害
    fireRateMultiplier: 0.9, // 较慢射速
    bulletCount: 1,

    // 初始武器
    initialWeapon: 'MISSILE',

    // 天赋：护盾
    talent: {
      id: 'warm_shield',
      name: '温柔守护',
      description: '生成护盾，持续5秒',
      cooldown: 20000,
      effect: 'shield',
      duration: 5000,
      value: {
        shieldAmount: 50,
      },
    },

    // 外观
    color: 0xff6b6b,
    avatar: 'soyo',                            // 角色头像图片：asset/character/soyo.png
    portrait: 'soyo',                          // 游戏内角色图片：asset/character/soyo.png
    displaySize: { width: 100, height: 100 },  // 游戏内显示尺寸（像素）- 翻倍后
    hitbox: { width: 80, height: 100 },         // 碰撞体尺寸（像素）- 翻倍后
  },
};

// 导出角色ID列表（用于遍历）
export const CHARACTER_IDS = Object.keys(CHARACTERS);