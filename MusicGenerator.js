/**
 * 背景音乐生成器 - 使用 Web Audio API 生成循环背景音乐
 */
export class MusicGenerator {
  constructor() {
    this.audioContext = null;
    this.initialized = false;
    this.isPlaying = false;
    this.currentMusic = null;
    this.scheduledNodes = []; // 跟踪已调度的节点
  }

  /**
   * 初始化音频上下文
   */
  init() {
    if (this.initialized) return;

    try {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      this.initialized = true;
      console.log('【音乐系统】Web Audio API 初始化成功');
    } catch (error) {
      console.error('【音乐系统】Web Audio API 初始化失败:', error);
    }
  }

  /**
   * 播放菜单背景音乐
   */
  playMenuBGM() {
    if (!this.initialized) return;
    this.stopMusic();

    const gain = this.audioContext.createGain();
    gain.gain.setValueAtTime(0.08, this.audioContext.currentTime);
    gain.connect(this.audioContext.destination);

    this.currentMusic = { gain };

    // 悠扬的和弦进行
    const chordPattern = [
      { notes: [261.63, 329.63, 392], duration: 2 },    // C大三和弦
      { notes: [293.66, 369.99, 440], duration: 2 },     // D小三和弦
      { notes: [329.63, 415.30, 493.88], duration: 2 },   // E小三和弦
      { notes: [349.23, 440, 523.25], duration: 2 },     // F大三和弦
    ];

    let startTime = this.audioContext.currentTime;
    const loopDuration = chordPattern.reduce((sum, chord) => sum + chord.duration, 0);

    const playChordPattern = () => {
      if (!this.currentMusic) return;

      let time = startTime;

      chordPattern.forEach(chord => {
        chord.notes.forEach(freq => {
          const osc = this.audioContext.createOscillator();
          const noteGain = this.audioContext.createGain();

          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, time);

          noteGain.gain.setValueAtTime(0, time);
          noteGain.gain.linearRampToValueAtTime(0.08, time + 0.1);
          noteGain.gain.linearRampToValueAtTime(0.08, time + chord.duration - 0.2);
          noteGain.gain.exponentialRampToValueAtTime(0.01, time + chord.duration);

          osc.connect(noteGain);
          noteGain.connect(gain);

          osc.start(time);
          osc.stop(time + chord.duration);

          this.scheduledNodes.push(osc);
        });

        time += chord.duration;
      });

      // 循环播放
      startTime += loopDuration;
      if (this.currentMusic) {
        this.currentMusic.timeoutId = setTimeout(playChordPattern, (loopDuration - 0.5) * 1000);
      }
    };

    this.isPlaying = true;
    playChordPattern();
  }

  /**
   * 播放游戏背景音乐
   */
  playGameBGM() {
    if (!this.initialized) return;
    this.stopMusic();

    const gain = this.audioContext.createGain();
    gain.gain.setValueAtTime(0.06, this.audioContext.currentTime);
    gain.connect(this.audioContext.destination);

    this.currentMusic = { gain };

    // 激烈的战斗节奏
    const bassPattern = [
      { freq: 130.81, duration: 0.25 },  // C3
      { freq: 130.81, duration: 0.25 },
      { freq: 146.83, duration: 0.25 },  // D3
      { freq: 146.83, duration: 0.25 },
      { freq: 164.81, duration: 0.25 },  // E3
      { freq: 164.81, duration: 0.25 },
      { freq: 146.83, duration: 0.25 },  // D3
      { freq: 146.83, duration: 0.25 },
    ];

    const melodyPattern = [
      { freq: 523.25, duration: 0.125 },  // C5
      { freq: 0, duration: 0.125 },       // 静音
      { freq: 659.25, duration: 0.125 },  // E5
      { freq: 0, duration: 0.125 },
      { freq: 783.99, duration: 0.125 },  // G5
      { freq: 0, duration: 0.125 },
      { freq: 659.25, duration: 0.125 },  // E5
      { freq: 0, duration: 0.125 },
      { freq: 523.25, duration: 0.125 },  // C5
      { freq: 0, duration: 0.125 },
      { freq: 392, duration: 0.125 },     // G4
      { freq: 0, duration: 0.125 },
      { freq: 440, duration: 0.125 },     // A4
      { freq: 0, duration: 0.125 },
      { freq: 523.25, duration: 0.125 },  // C5
      { freq: 0, duration: 0.125 },
    ];

    let startTime = this.audioContext.currentTime;
    const loopDuration = 2; // 2秒循环

    const playPattern = () => {
      if (!this.currentMusic) return;

      let time = startTime;

      // 播放贝斯
      bassPattern.forEach(note => {
        if (note.freq > 0) {
          const osc = this.audioContext.createOscillator();
          const noteGain = this.audioContext.createGain();

          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(note.freq, time);

          noteGain.gain.setValueAtTime(0.15, time);
          noteGain.gain.exponentialRampToValueAtTime(0.01, time + note.duration * 0.8);

          osc.connect(noteGain);
          noteGain.connect(gain);

          osc.start(time);
          osc.stop(time + note.duration);

          this.scheduledNodes.push(osc);
        }
        time += note.duration;
      });

      // 播放旋律
      time = startTime;
      melodyPattern.forEach(note => {
        if (note.freq > 0) {
          const osc = this.audioContext.createOscillator();
          const noteGain = this.audioContext.createGain();

          osc.type = 'square';
          osc.frequency.setValueAtTime(note.freq, time);

          noteGain.gain.setValueAtTime(0.08, time);
          noteGain.gain.exponentialRampToValueAtTime(0.01, time + note.duration * 0.7);

          osc.connect(noteGain);
          noteGain.connect(gain);

          osc.start(time);
          osc.stop(time + note.duration);

          this.scheduledNodes.push(osc);
        }
        time += note.duration;
      });

      // 循环播放
      startTime += loopDuration;
      if (this.currentMusic) {
        this.currentMusic.timeoutId = setTimeout(playPattern, (loopDuration - 0.1) * 1000);
      }
    };

    this.isPlaying = true;
    playPattern();
  }

  /**
   * 停止当前音乐
   */
  stopMusic() {
    if (this.currentMusic) {
      // 清除定时器
      if (this.currentMusic.timeoutId) {
        clearTimeout(this.currentMusic.timeoutId);
      }

      // 停止所有已调度的节点
      this.scheduledNodes.forEach(node => {
        try {
          node.stop();
        } catch (e) {
          // 节点可能已经停止
        }
      });
      this.scheduledNodes = [];

      // 渐出效果
      if (this.currentMusic.gain) {
        this.currentMusic.gain.gain.exponentialRampToValueAtTime(
          0.001,
          this.audioContext.currentTime + 0.5
        );
      }

      this.currentMusic = null;
    }

    this.isPlaying = false;
  }

  /**
   * 设置音乐音量
   * @param {number} volume - 音量 (0-1)
   */
  setVolume(volume) {
    if (this.currentMusic && this.currentMusic.gain) {
      this.currentMusic.gain.gain.setValueAtTime(
        Math.max(0, Math.min(1, volume)),
        this.audioContext.currentTime
      );
    }
  }

  /**
   * 检查是否正在播放
   */
  isPlayingMusic() {
    return this.isPlaying;
  }
}