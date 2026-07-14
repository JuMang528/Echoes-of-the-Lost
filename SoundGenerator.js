/**
 * 音效生成器 - 使用 Web Audio API 程序化生成音效
 */
export class SoundGenerator {
  constructor() {
    this.audioContext = null;
    this.initialized = false;
  }

  /**
   * 初始化音频上下文（需要用户交互后调用）
   */
  init() {
    if (this.initialized) return;

    try {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      this.initialized = true;
      console.log('【音频系统】Web Audio API 初始化成功');
    } catch (error) {
      console.error('【音频系统】Web Audio API 初始化失败:', error);
    }
  }

  /**
   * 射击音效
   */
  playShoot() {
    if (!this.initialized) return;

    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();

    osc.connect(gain);
    gain.connect(this.audioContext.destination);

    osc.type = 'square';
    osc.frequency.setValueAtTime(800, this.audioContext.currentTime);
    osc.frequency.exponentialRampToValueAtTime(200, this.audioContext.currentTime + 0.1);

    gain.gain.setValueAtTime(0.1, this.audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);

    osc.start();
    osc.stop(this.audioContext.currentTime + 0.1);
  }

  /**
   * 敌人爆炸音效
   */
  playExplosion() {
    if (!this.initialized) return;

    // 创建噪声
    const bufferSize = this.audioContext.sampleRate * 0.3;
    const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
    const output = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const noise = this.audioContext.createBufferSource();
    noise.buffer = buffer;

    // 创建滤波器
    const filter = this.audioContext.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1000, this.audioContext.currentTime);
    filter.frequency.exponentialRampToValueAtTime(20, this.audioContext.currentTime + 0.3);

    // 创建增益节点
    const gain = this.audioContext.createGain();
    gain.gain.setValueAtTime(0.3, this.audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.audioContext.destination);

    noise.start();
    noise.stop(this.audioContext.currentTime + 0.3);
  }

  /**
   * 玩家受伤音效
   */
  playHurt() {
    if (!this.initialized) return;

    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();

    osc.connect(gain);
    gain.connect(this.audioContext.destination);

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(200, this.audioContext.currentTime);
    osc.frequency.exponentialRampToValueAtTime(50, this.audioContext.currentTime + 0.2);

    gain.gain.setValueAtTime(0.2, this.audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.2);

    osc.start();
    osc.stop(this.audioContext.currentTime + 0.2);
  }

  /**
   * 升级音效
   */
  playLevelUp() {
    if (!this.initialized) return;

    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6

    notes.forEach((freq, index) => {
      const osc = this.audioContext.createOscillator();
      const gain = this.audioContext.createGain();

      osc.connect(gain);
      gain.connect(this.audioContext.destination);

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, this.audioContext.currentTime + index * 0.1);

      gain.gain.setValueAtTime(0, this.audioContext.currentTime + index * 0.1);
      gain.gain.linearRampToValueAtTime(0.15, this.audioContext.currentTime + index * 0.1 + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + index * 0.1 + 0.3);

      osc.start(this.audioContext.currentTime + index * 0.1);
      osc.stop(this.audioContext.currentTime + index * 0.1 + 0.3);
    });
  }

  /**
   * UI点击音效
   */
  playClick() {
    if (!this.initialized) return;

    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();

    osc.connect(gain);
    gain.connect(this.audioContext.destination);

    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, this.audioContext.currentTime);
    osc.frequency.exponentialRampToValueAtTime(800, this.audioContext.currentTime + 0.05);

    gain.gain.setValueAtTime(0.1, this.audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.05);

    osc.start();
    osc.stop(this.audioContext.currentTime + 0.05);
  }

  /**
   * 游戏结束音效
   */
  playGameOver() {
    if (!this.initialized) return;

    const notes = [392, 349.23, 329.63, 261.63]; // G4, F4, E4, C4

    notes.forEach((freq, index) => {
      const osc = this.audioContext.createOscillator();
      const gain = this.audioContext.createGain();

      osc.connect(gain);
      gain.connect(this.audioContext.destination);

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, this.audioContext.currentTime + index * 0.2);

      gain.gain.setValueAtTime(0, this.audioContext.currentTime + index * 0.2);
      gain.gain.linearRampToValueAtTime(0.15, this.audioContext.currentTime + index * 0.2 + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + index * 0.2 + 0.4);

      osc.start(this.audioContext.currentTime + index * 0.2);
      osc.stop(this.audioContext.currentTime + index * 0.2 + 0.4);
    });
  }

  /**
   * 波次开始音效
   */
  playWaveStart() {
    if (!this.initialized) return;

    const osc1 = this.audioContext.createOscillator();
    const osc2 = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.audioContext.destination);

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(440, this.audioContext.currentTime);
    osc1.frequency.exponentialRampToValueAtTime(880, this.audioContext.currentTime + 0.2);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(554.37, this.audioContext.currentTime);
    osc2.frequency.exponentialRampToValueAtTime(1108.73, this.audioContext.currentTime + 0.2);

    gain.gain.setValueAtTime(0.15, this.audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);

    osc1.start();
    osc2.start();
    osc1.stop(this.audioContext.currentTime + 0.3);
    osc2.stop(this.audioContext.currentTime + 0.3);
  }

  /**
   * 拾取道具音效
   */
  playPowerUp() {
    if (!this.initialized) return;

    const notes = [440, 554.37, 659.25]; // A4, C#5, E5

    notes.forEach((freq, index) => {
      const osc = this.audioContext.createOscillator();
      const gain = this.audioContext.createGain();

      osc.connect(gain);
      gain.connect(this.audioContext.destination);

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, this.audioContext.currentTime + index * 0.08);

      gain.gain.setValueAtTime(0, this.audioContext.currentTime + index * 0.08);
      gain.gain.linearRampToValueAtTime(0.12, this.audioContext.currentTime + index * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + index * 0.08 + 0.2);

      osc.start(this.audioContext.currentTime + index * 0.08);
      osc.stop(this.audioContext.currentTime + index * 0.08 + 0.2);
    });
  }

  /**
   * 护盾激活音效
   */
  playShield() {
    if (!this.initialized) return;

    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();

    osc.connect(gain);
    gain.connect(this.audioContext.destination);

    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, this.audioContext.currentTime);
    osc.frequency.setValueAtTime(1200, this.audioContext.currentTime + 0.1);
    osc.frequency.setValueAtTime(1600, this.audioContext.currentTime + 0.2);

    gain.gain.setValueAtTime(0.12, this.audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);

    osc.start();
    osc.stop(this.audioContext.currentTime + 0.3);
  }
}