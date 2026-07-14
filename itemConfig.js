/**
 * 道具技能配置文件
 * 只保留6种道具：攻击力增加、射速提升、移速提升、生命强化、吸血效果、子弹数量
 */

export const ITEMS = {
  // 1. 攻击力增加（保留）
  DAMAGE_BOOST: {
    id: 'damage_boost',
    name: '攻击力增强',
    description: '攻击力+20%',
    type: 'stat_boost',
    maxLevel: 3,
    levelScaling: {
      value: 0.1,        // 每级效果+10%（Lv.2: +30%, Lv.3: +40%）
    },
    effect: {
      stat: 'damageMultiplier', // 修改为倍率属性
      value: 0.2,        // 初始+20%（直接加到倍率上）
      operation: 'add',  // 修改为加法操作
    },
    iconColor: '#ff6b6b',
  },

  // 2. 射速提升（保留）
  FIRE_RATE_BOOST: {
    id: 'fire_rate_boost',
    name: '射速提升',
    description: '射击速度提升15%（乘算，收益递减）',
    type: 'stat_boost',
    maxLevel: 3,
    levelScaling: {
      // 【数值调整】射速道具改乘算，实现收益递减
      // 乘算逻辑：每次升级 × (1 - 0.15)，收益递减
      // 例如：0.8 × 0.85 = 0.68（减少0.12）
      //       0.68 × 0.85 = 0.578（减少0.102）
      //       0.578 × 0.85 = 0.486（减少0.092）
      // 下限保护：最小0.2（最快5倍）
    },
    effect: {
      stat: 'fireRateMultiplier',
      value: -0.15,      // 乘法系数：减少15%（× 0.85）
      operation: 'multiply', // 【数值调整】改为乘算
    },
    iconColor: '#feca57',
  },

  // 3. 移动速度提升（保留）
  SPEED_BOOST: {
    id: 'speed_boost',
    name: '移动加速',
    description: '移动速度+25%',
    type: 'stat_boost',
    maxLevel: 3,
    levelScaling: {
      value: 0.08,       // 每级效果+8%
    },
    effect: {
      stat: 'speed',
      value: 0.25,
      operation: 'multiply',
    },
    iconColor: '#26de81',
  },

  // 4. 生命强化（保留）
  HEALTH_BOOST: {
    id: 'health_boost',
    name: '生命强化',
    description: '最大生命值+50',
    type: 'stat_boost',
    maxLevel: 3,
    levelScaling: {
      value: 20,         // 每级额外+20生命
    },
    effect: {
      stat: 'maxHealth',
      value: 50,
      operation: 'add',
      alsoHeal: true,    // 同时恢复生命
    },
    iconColor: '#ff9ff3',
  },

  // 5. 吸血效果（保留）
  VAMPIRISM: {
    id: 'vampirism',
    name: '吸血',
    description: '击杀敌人恢复5点生命',
    type: 'special',
    maxLevel: 3,
    levelScaling: {
      healAmount: 2,     // 每级额外恢复+2生命
    },
    effect: {
      type: 'vampirism',
      healAmount: 5,
    },
    iconColor: '#6c5ce7',
  },

  // 6. 子弹数量（新增）
  BULLET_COUNT: {
    id: 'bullet_count',
    name: '子弹增加',
    description: '子弹数量+1（上限3颗）',
    type: 'stat_boost',
    maxLevel: 3,
    levelScaling: {
      // 【数值调整】子弹数量道具：每次+1，配合上限保护
      // Lv.1: +1 → 2颗
      // Lv.2: +1 → 3颗（上限）
      // Lv.3: +1 → 3颗（被上限限制）
    },
    effect: {
      stat: 'bulletCount',
      value: 1,
      operation: 'add',
      affectedWeapons: ['BASIC', 'MISSILE'],
    },
    iconColor: '#fd79a8',
  },
};

// 导出道具ID列表（用于遍历）
export const ITEM_IDS = Object.keys(ITEMS);