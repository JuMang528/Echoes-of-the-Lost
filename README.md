# 飞机大战肉鸽游戏

一个基于 Phaser 3 框架开发的飞机大战射击游戏，融合了肉鸽（Roguelike）元素。

## 游戏特性

- **现代简约视觉风格**：清晰的视觉层次和流畅的动画效果
- **肉鸽升级系统**：每次升级可以从随机出现的武器和道具中进行选择
- **多种敌人类型**：小型、中型、大型敌机，各有不同的攻击模式
- **波次系统**：逐渐增加的难度曲线，每波敌人数量和强度递增

## 技术栈

- **游戏引擎**: Phaser 3 (v3.80.1)
- **构建工具**: Vite 5
- **语言**: JavaScript ES6+

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

游戏将在 http://localhost:3000 启动，自动在浏览器中打开。

### 构建生产版本

```bash
npm run build
```

构建产物将输出到 `dist` 目录。

### 预览生产版本

```bash
npm run preview
```

## 游戏操作

- **移动**: WASD 或 方向键
- **射击**: 自动射击
- **暂停**: ESC 键

## 项目结构

```
src/
├── main.js              # 游戏入口
├── config/              # 配置文件
│   ├── gameConfig.js    # 游戏基础配置
│   ├── weaponConfig.js  # 武器配置
│   ├── itemConfig.js    # 道具配置
│   └── enemyConfig.js   # 敌人配置
├── scenes/              # 游戏场景
│   ├── BootScene.js     # 启动场景
│   ├── MenuScene.js     # 主菜单
│   ├── GameScene.js     # 主游戏场景
│   ├── UpgradeScene.js  # 升级选择
│   └── GameOverScene.js # 游戏结束
├── entities/            # 游戏实体
│   ├── Player.js        # 玩家
│   ├── Enemy.js         # 敌人基类
│   └── Bullet.js        # 子弹
├── systems/             # 游戏系统
│   ├── InputSystem.js   # 输入处理
│   ├── CollisionSystem.js # 碰撞检测
│   ├── WaveSystem.js    # 波次系统
│   └── UpgradeSystem.js # 升级系统
├── ui/                  # UI组件
│   ├── HUD.js           # HUD界面
│   ├── MenuUI.js        # 菜单UI
│   ├── UpgradeUI.js     # 升级UI
│   └── GameOverUI.js    # 结束UI
└── utils/               # 工具函数
    ├── ObjectPool.js    # 对象池
    └── MathUtils.js     # 数学工具
```

## 开发说明

### 核心系统

1. **玩家系统**: 控制移动、射击、生命值管理
2. **敌人系统**: 多种敌人类型、AI行为、波次生成
3. **子弹系统**: 对象池复用、碰撞检测
4. **升级系统**: 随机武器/道具选择、属性增强
5. **UI系统**: HUD显示、菜单交互、升级界面

### 性能优化

- 使用对象池复用子弹和敌人对象
- 使用 Phaser 的 Arcade 物理引擎进行碰撞检测
- 合理设置场景和渲染参数

## 文档

详细的项目文档位于 `.trae/documents/` 目录：

- `飞机大战肉鸽游戏PRD.md` - 产品需求文档
- `飞机大战肉鸽游戏技术架构.md` - 技术架构文档

## 许可证

MIT License