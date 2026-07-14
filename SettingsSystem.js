/**
 * 设置系统 - 管理游戏设置，支持可扩展配置
 */
export class SettingsSystem {
  constructor() {
    // 默认设置配置（可扩展）
    this.defaultSettings = {
      // 音频设置
      soundEnabled: true,
      soundVolume: 1.0,
      musicEnabled: true,
      musicVolume: 0.5,

      // 游戏设置（预留扩展）
      showFPS: false,
      screenShake: true,
      particleQuality: 'high',

      // 控制设置（预留扩展）
      moveSpeed: 1.0,
      autoFire: true,
    };

    // 当前设置
    this.settings = {};

    // 设置项配置（定义每个设置项的类型、范围、标签等）
    this.settingsConfig = {
      // 音频设置组
      audio: {
        label: '音频设置',
        items: {
          soundEnabled: {
            type: 'toggle',
            label: '音效开关',
            default: true,
          },
          soundVolume: {
            type: 'slider',
            label: '音效音量',
            min: 0,
            max: 1,
            step: 0.1,
            default: 1.0,
          },
          musicEnabled: {
            type: 'toggle',
            label: '音乐开关',
            default: true,
          },
          musicVolume: {
            type: 'slider',
            label: '音乐音量',
            min: 0,
            max: 1,
            step: 0.1,
            default: 0.5,
          },
        },
      },

      // 游戏设置组（预留扩展）
      game: {
        label: '游戏设置',
        items: {
          showFPS: {
            type: 'toggle',
            label: '显示FPS',
            default: false,
          },
          screenShake: {
            type: 'toggle',
            label: '屏幕震动',
            default: true,
          },
          particleQuality: {
            type: 'select',
            label: '粒子质量',
            options: ['low', 'medium', 'high'],
            default: 'high',
          },
        },
      },

      // 控制设置组（预留扩展）
      controls: {
        label: '控制设置',
        items: {
          moveSpeed: {
            type: 'slider',
            label: '移动灵敏度',
            min: 0.5,
            max: 2,
            step: 0.1,
            default: 1.0,
          },
          autoFire: {
            type: 'toggle',
            label: '自动射击',
            default: true,
          },
        },
      },
    };

    // 加载设置
    this.loadSettings();
  }

  /**
   * 加载设置（从 localStorage）
   */
  loadSettings() {
    try {
      const savedSettings = localStorage.getItem('gameSettings');
      if (savedSettings) {
        this.settings = JSON.parse(savedSettings);
        console.log('【设置系统】已加载保存的设置:', this.settings);
      } else {
        // 使用默认设置
        this.settings = { ...this.defaultSettings };
        console.log('【设置系统】使用默认设置');
      }
    } catch (error) {
      console.error('【设置系统】加载设置失败:', error);
      this.settings = { ...this.defaultSettings };
    }
  }

  /**
   * 保存设置（到 localStorage）
   */
  saveSettings() {
    try {
      localStorage.setItem('gameSettings', JSON.stringify(this.settings));
      console.log('【设置系统】设置已保存:', this.settings);
    } catch (error) {
      console.error('【设置系统】保存设置失败:', error);
    }
  }

  /**
   * 获取设置值
   * @param {string} key - 设置键名
   * @returns {*} 设置值
   */
  get(key) {
    return this.settings[key] !== undefined
      ? this.settings[key]
      : this.defaultSettings[key];
  }

  /**
   * 设置设置值
   * @param {string} key - 设置键名
   * @param {*} value - 设置值
   */
  set(key, value) {
    // 验证设置项是否存在
    if (!this.defaultSettings.hasOwnProperty(key)) {
      console.warn(`【设置系统】未知设置项: ${key}`);
      return;
    }

    // 验证值是否在有效范围内
    const config = this.getSettingConfig(key);
    if (config) {
      if (config.type === 'slider') {
        value = Math.max(config.min, Math.min(config.max, value));
      } else if (config.type === 'select') {
        if (!config.options.includes(value)) {
          console.warn(`【设置系统】无效选项: ${value}`);
          return;
        }
      }
    }

    this.settings[key] = value;
    this.saveSettings();

    // 触发设置变更事件
    this.onSettingChanged(key, value);
  }

  /**
   * 获取设置项的配置
   * @param {string} key - 设置键名
   * @returns {Object|null} 设置项配置
   */
  getSettingConfig(key) {
    for (const groupKey in this.settingsConfig) {
      const group = this.settingsConfig[groupKey];
      if (group.items.hasOwnProperty(key)) {
        return group.items[key];
      }
    }
    return null;
  }

  /**
   * 获取所有设置组的配置
   * @returns {Object} 设置组配置
   */
  getSettingsGroups() {
    return this.settingsConfig;
  }

  /**
   * 设置变更事件处理
   * @param {string} key - 设置键名
   * @param {*} value - 设置值
   */
  onSettingChanged(key, value) {
    console.log(`【设置系统】设置变更: ${key} = ${value}`);

    // 触发全局事件（供其他系统监听）
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('settingChanged', {
          detail: { key, value },
        })
      );
    }
  }

  /**
   * 重置所有设置到默认值
   */
  resetToDefault() {
    this.settings = { ...this.defaultSettings };
    this.saveSettings();
    console.log('【设置系统】已重置为默认设置');

    // 触发重置事件
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('settingsReset'));
    }
  }

  /**
   * 添加新的设置项（支持动态扩展）
   * @param {string} groupKey - 设置组键名
   * @param {string} itemKey - 设置项键名
   * @param {Object} config - 设置项配置
   * @param {*} defaultValue - 默认值
   */
  addSettingItem(groupKey, itemKey, config, defaultValue) {
    // 确保设置组存在
    if (!this.settingsConfig[groupKey]) {
      this.settingsConfig[groupKey] = {
        label: groupKey,
        items: {},
      };
    }

    // 添加设置项配置
    this.settingsConfig[groupKey].items[itemKey] = {
      ...config,
      default: defaultValue,
    };

    // 添加默认值
    this.defaultSettings[itemKey] = defaultValue;

    // 如果当前设置中没有该项，使用默认值
    if (this.settings[itemKey] === undefined) {
      this.settings[itemKey] = defaultValue;
    }

    console.log(`【设置系统】已添加设置项: ${groupKey}.${itemKey}`);
  }

  /**
   * 获取设置状态摘要
   * @returns {Object} 设置状态
   */
  getStatus() {
    return {
      settings: this.settings,
      groupsCount: Object.keys(this.settingsConfig).length,
      itemsCount: Object.keys(this.defaultSettings).length,
    };
  }
}

// 创建单例实例
export const settingsSystem = new SettingsSystem();