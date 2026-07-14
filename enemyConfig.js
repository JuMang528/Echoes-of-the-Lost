// 敌人配置
export const ENEMIES = {
  // 小型敌机（普通敌人）
  SMALL: {
    id: 'small_enemy',
    name: '小型敌机',
    health: 30,
    speed: 200,
    damage: 10,  // 【修复】碰撞伤害：10点（玩家HP 100，碰撞10次死亡）
    scoreValue: 100,
    expValue: 10,
    width: 40,
    height: 40,
    movementPattern: 'straight',
    shootPattern: 'none',
    spawnWeight: 3,
    color: 0xff6b6b,
    // 【新增】图片配置
    portrait: 'basic',                         // 敌人图片：asset/enemy/basic.png
    displaySize: { width: 80, height: 80 },    // 显示尺寸（与原 width/height 一致）
    hitbox: { width: 160, height: 160 },         // 碰撞体尺寸（与原 width/height 一致）
  },

  // 中型敌机（精英敌人）
  MEDIUM: {
    id: 'medium_enemy',
    name: '中型敌机',
    health: 60,
    speed: 150,
    damage: 20,  // 【修复】碰撞伤害：20点（中型敌机伤害更高）
    scoreValue: 250,
    expValue: 25,
    width: 50,
    height: 50,
    movementPattern: 'zigzag',
    shootPattern: 'straight',
    fireRate: 1500,
    spawnWeight: 2,
    color: 0xfeca57,
    // 【新增】图片配置
    portrait: 'elite',                         // 敌人图片：asset/enemy/精英敌人.png
    displaySize: { width: 80, height: 80 },    // 显示尺寸（与原 width/height 一致）
    hitbox: { width: 160, height: 160 },         // 碰撞体尺寸（与原 width/height 一致）
  },

  // 大型敌机
  LARGE: {
    id: 'large_enemy',
    name: '大型敌机',
    health: 120,
    speed: 100,
    damage: 30,  // 【修复】碰撞伤害：30点（大型敌机伤害最高）
    scoreValue: 500,
    expValue: 50,
    width: 60,
    height: 60,
    movementPattern: 'sine',
    shootPattern: 'spread',
    fireRate: 2000,
    spawnWeight: 1,
    color: 0xff9ff3,
  },

  // 高速敌机（新增）
  FAST: {
    id: 'fast_enemy',
    name: '高速敌机',
    health: 15,            // 血量较低
    speed: 400,            // 速度更快
    damage: 15,  // 【修复】碰撞伤害：15点（高速敌机伤害适中）
    scoreValue: 150,
    expValue: 15,
    width: 35,
    height: 35,
    movementPattern: 'tracking',  // 追踪玩家
    shootPattern: 'none',
    spawnWeight: 2,
    color: 0xfd79a8,       // 粉色
  },
};

// 敌人移动模式
export const MOVEMENT_PATTERNS = {
  straight: (enemy, time) => {
    // 直线向下移动
    enemy.setVelocityY(enemy.speed);
  },

  zigzag: (enemy, time) => {
    // Z字形移动
    const frequency = 0.002;
    const amplitude = 100;
    enemy.setVelocityY(enemy.speed);
    enemy.x = enemy.startX + Math.sin(time * frequency) * amplitude;
  },

  sine: (enemy, time) => {
    // 正弦波移动
    const frequency = 0.003;
    const amplitude = 150;
    enemy.setVelocityY(enemy.speed);
    enemy.x = enemy.startX + Math.sin(time * frequency) * amplitude;
  },

  // 追踪移动模式（新增）
  tracking: (enemy, time) => {
    // 获取玩家位置
    const player = enemy.scene.player;
    if (!player || !player.active) {
      // 如果玩家不存在或不活跃，直线向下移动
      enemy.setVelocityY(enemy.speed);
      return;
    }

    // 计算朝向玩家的角度
    const angle = Math.atan2(player.y - enemy.y, player.x - enemy.x);
    const speedX = Math.cos(angle) * enemy.speed;
    const speedY = Math.sin(angle) * enemy.speed;

    // 设置速度朝向玩家移动
    enemy.setVelocity(speedX, speedY);
  },
};

// 敌人射击模式
export const SHOOT_PATTERNS = {
  straight: (enemy, scene) => {
    // 直线射击
    const bullet = scene.enemyBullets.get();
    if (bullet) {
      bullet.fire(enemy.x, enemy.y + 20, 0, 300, enemy.damage, false);
    }
  },

  spread: (enemy, scene) => {
    // 散射
    for (let i = -1; i <= 1; i++) {
      const bullet = scene.enemyBullets.get();
      if (bullet) {
        const angle = (i * 15) * (Math.PI / 180);
        const speedX = Math.sin(angle) * 250;
        const speedY = Math.cos(angle) * 250;
        bullet.fire(enemy.x, enemy.y + 20, speedX, speedY, enemy.damage, false);
      }
    }
  },
};

// 获取所有敌人类型ID列表
export const ENEMY_IDS = Object.keys(ENEMIES);