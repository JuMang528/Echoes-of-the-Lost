import Phaser from 'phaser';
import { GAME_CONFIG } from '../config/index.js';
import { settingsSystem } from '../systems/SettingsSystem.js';
import { audioManager } from '../audio/index.js';

/**
 * 设置面板UI - 显示和调节游戏设置
 */
export class SettingsPanel {
  /**
   * 创建设置面板
   * @param {Phaser.Scene} scene - Phaser场景
   * @param {number} x - X坐标
   * @param {number} y - Y坐标
   * @param {Function} onClose - 关闭回调
   */
  constructor(scene, x, y, onClose) {
    this.scene = scene;
    this.x = x;
    this.y = y;
    this.onClose = onClose;

    this.elements = [];
    this.currentGroupKey = 'audio'; // 当前显示的设置组

    // 创建面板
    this.createPanel();

    // 监听设置变更事件
    this.setupEventListeners();
  }

  /**
   * 创建设置面板
   */
  createPanel() {
    // 半透明背景
    this.background = this.scene.add.rectangle(
      this.x,
      this.y,
      600,
      500,
      0x000000,
      0.9
    );
    this.background.setDepth(300);
    this.elements.push(this.background);

    // 标题
    this.title = this.scene.add.text(this.x, this.y - 220, '系统设置', {
      fontSize: '48px',
      fontFamily: 'Arial, sans-serif',
      color: GAME_CONFIG.colors.primary,
      fontStyle: 'bold',
    });
    this.title.setOrigin(0.5);
    this.title.setDepth(300);
    this.elements.push(this.title);

    // 创建分组按钮
    this.createGroupTabs();

    // 创建设置内容区域
    this.contentContainer = this.scene.add.container(this.x, this.y - 50);
    this.contentContainer.setDepth(300);
    this.elements.push(this.contentContainer);

    // 显示当前组的设置项
    this.showGroupSettings(this.currentGroupKey);

    // 底部按钮区域
    this.createBottomButtons();
  }

  /**
   * 创建分组标签按钮
   */
  createGroupTabs() {
    const groups = settingsSystem.getSettingsGroups();
    const tabWidth = 150;
    const startX = this.x - (Object.keys(groups).length * tabWidth) / 2;

    this.tabButtons = [];

    Object.keys(groups).forEach((groupKey, index) => {
      const group = groups[groupKey];
      const x = startX + index * tabWidth;

      const button = this.scene.add.text(x, this.y - 170, group.label, {
        fontSize: '20px',
        fontFamily: 'Arial, sans-serif',
        color: groupKey === this.currentGroupKey ? '#ffffff' : '#aaaaaa',
        backgroundColor:
          groupKey === this.currentGroupKey
            ? GAME_CONFIG.colors.primary
            : '#333333',
        padding: { x: 15, y: 8 },
      });
      button.setOrigin(0.5);
      button.setInteractive({ useHandCursor: true });
      button.setDepth(300);

      // Hover效果
      button.on('pointerover', () => {
        audioManager.playClick();
        button.setStyle({
          backgroundColor:
            groupKey === this.currentGroupKey
              ? GAME_CONFIG.colors.secondary
              : '#555555',
        });
      });

      button.on('pointerout', () => {
        button.setStyle({
          backgroundColor:
            groupKey === this.currentGroupKey
              ? GAME_CONFIG.colors.primary
              : '#333333',
        });
      });

      // 点击切换分组
      button.on('pointerdown', () => {
        audioManager.playClick();
        this.switchGroup(groupKey);
      });

      this.elements.push(button);
      this.tabButtons.push({ button, groupKey });
    });
  }

  /**
   * 切换设置分组
   * @param {string} groupKey - 分组键名
   */
  switchGroup(groupKey) {
    this.currentGroupKey = groupKey;

    // 更新标签样式
    this.tabButtons.forEach(({ button, groupKey: key }) => {
      button.setStyle({
        color: key === this.currentGroupKey ? '#ffffff' : '#aaaaaa',
        backgroundColor:
          key === this.currentGroupKey
            ? GAME_CONFIG.colors.primary
            : '#333333',
      });
    });

    // 更新内容
    this.showGroupSettings(groupKey);
  }

  /**
   * 显示指定组的设置项
   * @param {string} groupKey - 分组键名
   */
  showGroupSettings(groupKey) {
    // 清除当前内容
    this.contentContainer.removeAll(true);

    const groups = settingsSystem.getSettingsGroups();
    const group = groups[groupKey];
    const items = group.items;

    // 创建设置项
    const itemHeight = 60;
    const startY = -150;
    let currentIndex = 0;

    Object.keys(items).forEach((itemKey) => {
      const config = items[itemKey];
      const currentValue = settingsSystem.get(itemKey);
      const y = startY + currentIndex * itemHeight;

      // 创建设置项
      this.createSettingItem(itemKey, config, currentValue, y);

      currentIndex++;
    });
  }

  /**
   * 创建单个设置项
   * @param {string} itemKey - 设置项键名
   * @param {Object} config - 设置项配置
   * @param {*} currentValue - 当前值
   * @param {number} y - Y坐标
   */
  createSettingItem(itemKey, config, currentValue, y) {
    // 设置项标签
    const label = this.scene.add.text(-250, y, config.label, {
      fontSize: '22px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff',
    });
    label.setOrigin(0, 0.5);
    this.contentContainer.add(label);

    // 根据类型创建不同的控件
    if (config.type === 'toggle') {
      this.createToggleControl(itemKey, config, currentValue, y);
    } else if (config.type === 'slider') {
      this.createSliderControl(itemKey, config, currentValue, y);
    } else if (config.type === 'select') {
      this.createSelectControl(itemKey, config, currentValue, y);
    }
  }

  /**
   * 创建开关控件
   */
  createToggleControl(itemKey, config, currentValue, y) {
    const button = this.scene.add.text(250, y, currentValue ? '开启' : '关闭', {
      fontSize: '20px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff',
      backgroundColor: currentValue ? GAME_CONFIG.colors.success : '#666666',
      padding: { x: 20, y: 10 },
    });
    button.setOrigin(0.5);
    button.setInteractive({ useHandCursor: true });

    // Hover效果
    button.on('pointerover', () => {
      button.setScale(1.05);
    });

    button.on('pointerout', () => {
      button.setScale(1);
    });

    // 点击切换
    button.on('pointerdown', () => {
      audioManager.playClick();
      const newValue = !currentValue;
      settingsSystem.set(itemKey, newValue);
      button.setText(newValue ? '开启' : '关闭');
      button.setStyle({
        backgroundColor: newValue ? GAME_CONFIG.colors.success : '#666666',
      });

      // 更新当前值引用（以便下次点击使用新值）
      currentValue = newValue;
    });

    this.contentContainer.add(button);
  }

  /**
   * 创建滑块控件
   */
  createSliderControl(itemKey, config, currentValue, y) {
    // 滑块背景
    const sliderBg = this.scene.add.rectangle(250, y, 200, 12, 0x333333);
    sliderBg.setOrigin(0.5);
    this.contentContainer.add(sliderBg);

    // 滑块进度
    const progress = (currentValue - config.min) / (config.max - config.min);
    const sliderProgress = this.scene.add.rectangle(
      250 - 100 + progress * 200,
      y,
      progress * 200,
      12,
      GAME_CONFIG.colors.accent
    );
    sliderProgress.setOrigin(0, 0.5);
    this.contentContainer.add(sliderProgress);

    // 滑块手柄
    const sliderHandle = this.scene.add.circle(
      250 - 100 + progress * 200,
      y,
      10,
      GAME_CONFIG.colors.primary
    );
    this.contentContainer.add(sliderHandle);

    // 数值显示
    const valueText = this.scene.add.text(
      350,
      y,
      currentValue.toFixed(1),
      {
        fontSize: '18px',
        fontFamily: 'Arial, sans-serif',
        color: '#ffffff',
      }
    );
    valueText.setOrigin(0.5);
    this.contentContainer.add(valueText);

    // 使滑块可拖动
    sliderBg.setInteractive();
    this.scene.input.setDraggable(sliderBg);

    // 拖动事件
    sliderBg.on('drag', (pointer, dragX) => {
      // 限制范围
      const minX = 250 - 100;
      const maxX = 250 + 100;
      const newX = Phaser.Math.Clamp(dragX, minX, maxX);

      // 计算新值
      const newProgress = (newX - minX) / 200;
      const newValue =
        config.min + newProgress * (config.max - config.min);

      // 应用步进值
      const steppedValue =
        Math.round(newValue / config.step) * config.step;

      // 更新设置
      settingsSystem.set(itemKey, steppedValue);

      // 更新UI
      const finalProgress =
        (steppedValue - config.min) / (config.max - config.min);
      sliderProgress.setSize(finalProgress * 200, 12);
      sliderProgress.setPosition(250 - 100, y);
      sliderHandle.setPosition(250 - 100 + finalProgress * 200, y);
      valueText.setText(steppedValue.toFixed(1));

      // 更新当前值引用
      currentValue = steppedValue;
    });
  }

  /**
   * 创建选择控件
   */
  createSelectControl(itemKey, config, currentValue, y) {
    const buttonWidth = 80;
    const startX = 250 - (config.options.length * buttonWidth) / 2;

    config.options.forEach((option, index) => {
      const x = startX + index * buttonWidth;

      const button = this.scene.add.text(x, y, option, {
        fontSize: '18px',
        fontFamily: 'Arial, sans-serif',
        color: option === currentValue ? '#ffffff' : '#aaaaaa',
        backgroundColor:
          option === currentValue ? GAME_CONFIG.colors.accent : '#444444',
        padding: { x: 10, y: 5 },
      });
      button.setOrigin(0.5);
      button.setInteractive({ useHandCursor: true });

      // Hover效果
      button.on('pointerover', () => {
        button.setStyle({
          backgroundColor:
            option === currentValue ? GAME_CONFIG.colors.primary : '#555555',
        });
      });

      button.on('pointerout', () => {
        button.setStyle({
          backgroundColor:
            option === currentValue ? GAME_CONFIG.colors.accent : '#444444',
        });
      });

      // 点击选择
      button.on('pointerdown', () => {
        audioManager.playClick();
        settingsSystem.set(itemKey, option);
        this.showGroupSettings(this.currentGroupKey); // 重新渲染当前组
      });

      this.contentContainer.add(button);
    });
  }

  /**
   * 创建底部按钮
   */
  createBottomButtons() {
    // 重置按钮
    const resetButton = this.scene.add.text(
      this.x - 100,
      this.y + 200,
      '重置默认',
      {
        fontSize: '24px',
        fontFamily: 'Arial, sans-serif',
        color: '#ffffff',
        backgroundColor: GAME_CONFIG.colors.warning,
        padding: { x: 20, y: 10 },
      }
    );
    resetButton.setOrigin(0.5);
    resetButton.setInteractive({ useHandCursor: true });
    resetButton.setDepth(300);

    resetButton.on('pointerover', () => {
      audioManager.playClick();
      resetButton.setScale(1.05);
    });

    resetButton.on('pointerout', () => {
      resetButton.setScale(1);
    });

    resetButton.on('pointerdown', () => {
      audioManager.playClick();
      settingsSystem.resetToDefault();
      this.showGroupSettings(this.currentGroupKey); // 重新渲染当前组
    });

    this.elements.push(resetButton);

    // 关闭按钮
    const closeButton = this.scene.add.text(this.x + 100, this.y + 200, '关闭', {
      fontSize: '24px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff',
      backgroundColor: GAME_CONFIG.colors.danger,
      padding: { x: 20, y: 10 },
    });
    closeButton.setOrigin(0.5);
    closeButton.setInteractive({ useHandCursor: true });
    closeButton.setDepth(300);

    closeButton.on('pointerover', () => {
      audioManager.playClick();
      closeButton.setScale(1.05);
    });

    closeButton.on('pointerout', () => {
      closeButton.setScale(1);
    });

    closeButton.on('pointerdown', () => {
      audioManager.playClick();
      this.close();
    });

    this.elements.push(closeButton);
  }

  /**
   * 设置事件监听
   */
  setupEventListeners() {
    // 监听设置重置事件（需要重新渲染UI）
    if (typeof window !== 'undefined') {
      this.settingsResetListener = () => {
        this.showGroupSettings(this.currentGroupKey);
      };
      window.addEventListener('settingsReset', this.settingsResetListener);
    }
  }

  /**
   * 关闭设置面板
   */
  close() {
    // 移除事件监听
    if (typeof window !== 'undefined') {
      window.removeEventListener('settingsReset', this.settingsResetListener);
    }

    // 销毁所有元素
    this.elements.forEach((element) => {
      if (element && element.destroy) {
        element.destroy();
      }
    });

    // 清空容器
    if (this.contentContainer) {
      this.contentContainer.removeAll(true);
      this.contentContainer.destroy();
    }

    // 调用关闭回调
    if (this.onClose) {
      this.onClose();
    }
  }

  /**
   * 显示设置面板
   */
  show() {
    this.elements.forEach((element) => {
      if (element && element.setVisible) {
        element.setVisible(true);
      }
    });
  }

  /**
   * 隐藏设置面板
   */
  hide() {
    this.elements.forEach((element) => {
      if (element && element.setVisible) {
        element.setVisible(false);
      }
    });
  }
}