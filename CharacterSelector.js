import { CHARACTERS, CHARACTER_IDS } from '../config/index.js';

/**
 * 角色选择器 - 主菜单角色选择UI组件
 */
export class CharacterSelector {
  /**
   * @param {Phaser.Scene} scene - 场景引用
   * @param {number} x - 中心X坐标
   * @param {number} y - 中心Y坐标
   */
  constructor(scene, x, y) {
    this.scene = scene;
    this.x = x;
    this.y = y;

    // 可选角色列表（排除默认测试角色）
    this.characterIds = CHARACTER_IDS.filter(id => id !== 'player');
    this.selectedIndex = 0;

    // 从localStorage读取上次选择
    const savedId = localStorage.getItem('selectedCharacter');
    if (savedId && this.characterIds.includes(savedId)) {
      this.selectedIndex = this.characterIds.indexOf(savedId);
    }

    // 容器（方便统一管理）
    this.container = scene.add.container(x, y);

    // 创建UI元素
    this.createUI();

    // 更新显示
    this.updateDisplay();
  }

  /**
   * 创建UI元素
   */
  createUI() {
    // 背景面板
    this.bgPanel = this.scene.add.rectangle(0, 0, 280, 200, 0x1a1a2e, 0.9);
    this.bgPanel.setStrokeStyle(2, 0x00cec9);
    this.container.add(this.bgPanel);

    // 角色头像（初始使用空纹理，由 updateDisplay() 设置）
    this.avatar = this.scene.add.image(-80, -30, '');
    this.avatar.setDisplaySize(70, 70);  // 设置显示尺寸
    this.avatar.setOrigin(0.5);
    this.avatar.setVisible(false);  // 初始隐藏，由 updateDisplay() 控制
    this.container.add(this.avatar);

    // 角色名字
    this.nameText = this.scene.add.text(0, -65, '', {
      fontSize: '22px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    this.nameText.setOrigin(0.5);
    this.container.add(this.nameText);

    // 角色描述
    this.descText = this.scene.add.text(10, -30, '', {
      fontSize: '14px',
      fontFamily: 'Arial, sans-serif',
      color: '#aaaaaa',
      wordWrap: { width: 160 },
    });
    this.descText.setOrigin(0, 0);
    this.container.add(this.descText);

    // 天赋信息
    this.talentLabel = this.scene.add.text(0, 15, '天赋', {
      fontSize: '14px',
      fontFamily: 'Arial, sans-serif',
      color: '#feca57',
      fontStyle: 'bold',
    });
    this.talentLabel.setOrigin(0.5);
    this.container.add(this.talentLabel);

    this.talentName = this.scene.add.text(0, 35, '', {
      fontSize: '16px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff',
    });
    this.talentName.setOrigin(0.5);
    this.container.add(this.talentName);

    this.talentDesc = this.scene.add.text(0, 55, '', {
      fontSize: '12px',
      fontFamily: 'Arial, sans-serif',
      color: '#aaaaaa',
      wordWrap: { width: 240 },
      align: 'center',
    });
    this.talentDesc.setOrigin(0.5);
    this.container.add(this.talentDesc);

    // 属性信息
    this.statsText = this.scene.add.text(0, 80, '', {
      fontSize: '13px',
      fontFamily: 'Arial, sans-serif',
      color: '#cccccc',
      align: 'center',
    });
    this.statsText.setOrigin(0.5);
    this.container.add(this.statsText);

    // 左右切换按钮
    this.leftArrow = this.scene.add.text(-130, -30, '<', {
      fontSize: '32px',
      fontFamily: 'Arial, sans-serif',
      color: '#00cec9',
    });
    this.leftArrow.setOrigin(0.5);
    this.leftArrow.setInteractive({ useHandCursor: true });
    this.leftArrow.on('pointerdown', () => this.prev());
    this.leftArrow.on('pointerover', () => this.leftArrow.setStyle({ color: '#ffffff' }));
    this.leftArrow.on('pointerout', () => this.leftArrow.setStyle({ color: '#00cec9' }));
    this.container.add(this.leftArrow);

    this.rightArrow = this.scene.add.text(130, -30, '>', {
      fontSize: '32px',
      fontFamily: 'Arial, sans-serif',
      color: '#00cec9',
    });
    this.rightArrow.setOrigin(0.5);
    this.rightArrow.setInteractive({ useHandCursor: true });
    this.rightArrow.on('pointerdown', () => this.next());
    this.rightArrow.on('pointerover', () => this.rightArrow.setStyle({ color: '#ffffff' }));
    this.rightArrow.on('pointerout', () => this.rightArrow.setStyle({ color: '#00cec9' }));
    this.container.add(this.rightArrow);

    // 页码指示
    this.pageText = this.scene.add.text(0, -85, '', {
      fontSize: '14px',
      fontFamily: 'Arial, sans-serif',
      color: '#666666',
    });
    this.pageText.setOrigin(0.5);
    this.container.add(this.pageText);
  }

  /**
   * 切换到上一个角色
   */
  prev() {
    this.selectedIndex = (this.selectedIndex - 1 + this.characterIds.length) % this.characterIds.length;
    this.updateDisplay();
  }

  /**
   * 切换到下一个角色
   */
  next() {
    this.selectedIndex = (this.selectedIndex + 1) % this.characterIds.length;
    this.updateDisplay();
  }

  /**
   * 更新显示内容
   */
  updateDisplay() {
    const charId = this.characterIds[this.selectedIndex];
    const char = CHARACTERS[charId];

    // 更新头像图片
    const avatarKey = `avatar_${charId}`;
    if (this.scene.textures.exists(avatarKey)) {
      // 【BUG修复】图片存在时：设置纹理、显示头像、隐藏后备圆形
      this.avatar.setTexture(avatarKey);
      this.avatar.setDisplaySize(70, 70);  // 确保显示尺寸与圆形一致（直径70px）
      this.avatar.setVisible(true);
      if (this.fallbackAvatar) {
        this.fallbackAvatar.setVisible(false);
      }
    } else {
      // 如果图片不存在，使用后备颜色圆形
      this.avatar.setTexture('');  // 清空图片
      this.avatar.setVisible(false);
      // 创建一个圆形作为后备（如果不存在）
      if (!this.fallbackAvatar) {
        this.fallbackAvatar = this.scene.add.circle(-80, -30, 35, char.color || 0x00cec9, 0.8);
        this.container.add(this.fallbackAvatar);
      } else {
        this.fallbackAvatar.setFillStyle(char.color || 0x00cec9);
        this.fallbackAvatar.setVisible(true);
      }
    }

    // 更新文字
    this.nameText.setText(char.name);
    this.descText.setText(char.description);
    this.pageText.setText(`${this.selectedIndex + 1} / ${this.characterIds.length}`);

    // 更新天赋信息
    if (char.talent) {
      this.talentName.setText(char.talent.name);
      this.talentDesc.setText(`${char.talent.description} | 冷却: ${char.talent.cooldown / 1000}秒`);
    } else {
      this.talentName.setText('无天赋');
      this.talentDesc.setText('');
    }

    // 更新属性信息
    const stats = `HP: ${char.maxHealth}  速度: ${char.speed}  子弹: ${char.bulletCount}`;
    this.statsText.setText(stats);

    // 保存选择
    localStorage.setItem('selectedCharacter', charId);
  }

  /**
   * 获取当前选中的角色ID
   * @returns {string}
   */
  getSelectedId() {
    return this.characterIds[this.selectedIndex];
  }
}
