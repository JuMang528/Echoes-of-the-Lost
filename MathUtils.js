/**
 * 数学工具函数
 */
export class MathUtils {
  /**
   * 在范围内生成随机整数
   * @param {number} min - 最小值
   * @param {number} max - 最大值
   * @returns {number} 随机整数
   */
  static randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  /**
   * 在范围内生成随机浮点数
   * @param {number} min - 最小值
   * @param {number} max - 最大值
   * @returns {number} 随机浮点数
   */
  static randomFloat(min, max) {
    return Math.random() * (max - min) + min;
  }

  /**
   * 计算两点之间的距离
   * @param {number} x1 - 第一个点的X坐标
   * @param {number} y1 - 第一个点的Y坐标
   * @param {number} x2 - 第二个点的X坐标
   * @param {number} y2 - 第二个点的Y坐标
   * @returns {number} 距离
   */
  static distance(x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    return Math.sqrt(dx * dx + dy * dy);
  }

  /**
   * 计算两点之间的角度（弧度）
   * @param {number} x1 - 第一个点的X坐标
   * @param {number} y1 - 第一个点的Y坐标
   * @param {number} x2 - 第二个点的X坐标
   * @param {number} y2 - 第二个点的Y坐标
   * @returns {number} 角度（弧度）
   */
  static angleBetween(x1, y1, x2, y2) {
    return Math.atan2(y2 - y1, x2 - x1);
  }

  /**
   * 角度转换为弧度
   * @param {number} degrees - 角度
   * @returns {number} 弧度
   */
  static degToRad(degrees) {
    return degrees * (Math.PI / 180);
  }

  /**
   * 弧度转换为角度
   * @param {number} radians - 弧度
   * @returns {number} 角度
   */
  static radToDeg(radians) {
    return radians * (180 / Math.PI);
  }

  /**
   * 限制数值在范围内
   * @param {number} value - 数值
   * @param {number} min - 最小值
   * @param {number} max - 最大值
   * @returns {number} 限制后的数值
   */
  static clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  /**
   * 线性插值
   * @param {number} start - 起始值
   * @param {number} end - 结束值
   * @param {number} t - 插值因子 (0-1)
   * @returns {number} 插值结果
   */
  static lerp(start, end, t) {
    return start + (end - start) * t;
  }

  /**
   * Fisher-Yates 洗牌算法
   * @param {Array} array - 要洗牌的数组
   * @returns {Array} 洗牌后的数组
   */
  static shuffle(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  /**
   * 根据权重随机选择
   * @param {Array} items - 对象数组
   * @param {string} weightKey - 权重属性名
   * @returns {Object} 随机选择的对象
   */
  static weightedRandom(items, weightKey = 'weight') {
    const totalWeight = items.reduce((sum, item) => sum + (item[weightKey] || 1), 0);
    let random = Math.random() * totalWeight;

    for (const item of items) {
      random -= (item[weightKey] || 1);
      if (random <= 0) {
        return item;
      }
    }

    return items[items.length - 1];
  }
}