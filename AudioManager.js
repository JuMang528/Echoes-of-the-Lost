import { SoundGenerator } from './SoundGenerator.js';
import { MusicGenerator } from './MusicGenerator.js';
import { settingsSystem } from '../systems/SettingsSystem.js';

/**
 * 音频管理器 - 统一管理游戏音效和背景音乐
 */
export class AudioManager {
  constructor() {
    this.soundGenerator = new SoundGenerator();
    this.musicGenerator = new MusicGenerator();
    this.initialized = false;

    // 从设置系统加载初始值
    this.soundEnabled = settingsSystem.get('soundEnabled');
    this.musicEnabled = settingsSystem.get('musicEnabled');
    this.soundVolume = settingsSystem.get('soundVolume');
    this.musicVolume = settingsSystem.get('musicVolume');
  }

  /**
   * 初始化音频系统（需要用户交互后调用）
   */
  init() {
    if (this.initialized) return;

    this.soundGenerator.init();
    this.musicGenerator.init();
    this.initialized = true;

    console.log('【音频系统】音频管理器初始化完成');
    console.log(`【音频系统】音效: ${this.soundEnabled ? '开启' : '关闭'}, 音量: ${this.soundVolume}`);
    console.log(`【音频系统】音乐: ${this.musicEnabled ? '开启' : '关闭'}, 音量: ${this.musicVolume}`);

    // 监听设置变更事件
    this.setupEventListeners();
  }

  /**
   * 设置事件监听
   */
  setupEventListeners() {
    if (typeof window !== 'undefined') {
      window.addEventListener('settingChanged', (event) => {
        this.onSettingChanged(event.detail.key, event.detail.value);
      });
    }
  }

  /**
   * 处理设置变更
   * @param {string} key - 设置键名
   * @param {*} value - 设置值
   */
  onSettingChanged(key, value) {
    if (key === 'soundEnabled') {
      this.soundEnabled = value;
      console.log(`【音频系统】音效开关: ${value ? '开启' : '关闭'}`);
    } else if (key === 'soundVolume') {
      this.soundVolume = value;
      console.log(`【音频系统】音效音量: ${value}`);
    } else if (key === 'musicEnabled') {
      this.musicEnabled = value;
      if (!value) {
        this.stopBGM();
      }
      console.log(`【音频系统】音乐开关: ${value ? '开启' : '关闭'}`);
    } else if (key === 'musicVolume') {
      this.musicVolume = value;
      this.musicGenerator.setVolume(value);
      console.log(`【音频系统】音乐音量: ${value}`);
    }
  }

  /**
   * 切换音效开关
   */
  toggleSound() {
    this.soundEnabled = !this.soundEnabled;
    console.log(`【音频系统】音效: ${this.soundEnabled ? '开启' : '关闭'}`);
    return this.soundEnabled;
  }

  /**
   * 切换音乐开关
   */
  toggleMusic() {
    this.musicEnabled = !this.musicEnabled;

    if (this.musicEnabled) {
      // 重新开启音乐
      console.log('【音频系统】音乐已开启');
    } else {
      // 关闭音乐
      this.musicGenerator.stopMusic();
      console.log('【音频系统】音乐已关闭');
    }

    return this.musicEnabled;
  }

  /**
   * 设置音效音量
   * @param {number} volume - 音量 (0-1)
   */
  setSoundVolume(volume) {
    this.soundVolume = Math.max(0, Math.min(1, volume));
  }

  /**
   * 设置音乐音量
   * @param {number} volume - 音量 (0-1)
   */
  setMusicVolume(volume) {
    this.musicVolume = Math.max(0, Math.min(1, volume));
    this.musicGenerator.setVolume(this.musicVolume);
  }

  /**
   * 播放射击音效
   */
  playShoot() {
    if (this.soundEnabled && this.initialized) {
      this.soundGenerator.playShoot();
    }
  }

  /**
   * 播放爆炸音效
   */
  playExplosion() {
    if (this.soundEnabled && this.initialized) {
      this.soundGenerator.playExplosion();
    }
  }

  /**
   * 播放受伤音效
   */
  playHurt() {
    if (this.soundEnabled && this.initialized) {
      this.soundGenerator.playHurt();
    }
  }

  /**
   * 播放升级音效
   */
  playLevelUp() {
    if (this.soundEnabled && this.initialized) {
      this.soundGenerator.playLevelUp();
    }
  }

  /**
   * 播放UI点击音效
   */
  playClick() {
    if (this.soundEnabled && this.initialized) {
      this.soundGenerator.playClick();
    }
  }

  /**
   * 播放游戏结束音效
   */
  playGameOver() {
    if (this.soundEnabled && this.initialized) {
      this.soundGenerator.playGameOver();
    }
  }

  /**
   * 播放波次开始音效
   */
  playWaveStart() {
    if (this.soundEnabled && this.initialized) {
      this.soundGenerator.playWaveStart();
    }
  }

  /**
   * 播放拾取道具音效
   */
  playPowerUp() {
    if (this.soundEnabled && this.initialized) {
      this.soundGenerator.playPowerUp();
    }
  }

  /**
   * 播放护盾音效
   */
  playShield() {
    if (this.soundEnabled && this.initialized) {
      this.soundGenerator.playShield();
    }
  }

  // ==================== 音乐接口 ====================

  /**
   * 播放菜单背景音乐
   */
  playMenuBGM() {
    if (this.musicEnabled && this.initialized) {
      this.musicGenerator.playMenuBGM();
      this.musicGenerator.setVolume(this.musicVolume);
    }
  }

  /**
   * 播放游戏背景音乐
   */
  playGameBGM() {
    if (this.musicEnabled && this.initialized) {
      this.musicGenerator.playGameBGM();
      this.musicGenerator.setVolume(this.musicVolume);
    }
  }

  /**
   * 停止背景音乐
   */
  stopBGM() {
    this.musicGenerator.stopMusic();
  }

  /**
   * 暂停背景音乐
   */
  pauseBGM() {
    this.musicGenerator.stopMusic();
  }

  /**
   * 恢复背景音乐
   * @param {string} type - 音乐类型 ('menu' 或 'game')
   */
  resumeBGM(type) {
    if (this.musicEnabled && this.initialized) {
      if (type === 'menu') {
        this.playMenuBGM();
      } else if (type === 'game') {
        this.playGameBGM();
      }
    }
  }

  /**
   * 获取音频状态
   */
  getStatus() {
    return {
      initialized: this.initialized,
      soundEnabled: this.soundEnabled,
      musicEnabled: this.musicEnabled,
      soundVolume: this.soundVolume,
      musicVolume: this.musicVolume,
      isPlayingMusic: this.musicGenerator.isPlayingMusic(),
    };
  }
}

// 创建单例实例
export const audioManager = new AudioManager();