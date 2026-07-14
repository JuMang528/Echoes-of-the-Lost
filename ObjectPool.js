/**
 * 对象池类 - 用于复用游戏对象，提升性能
 */
export class ObjectPool {
  /**
   * 创建对象池
   * @param {Phaser.Scene} scene - Phaser场景
   * @param {Function} classType - 对象类类型
   * @param {Phaser.Physics.Arcade.Group} group - 物理组（可选）
   * @param {number} size - 初始池大小
   */
  constructor(scene, classType, group = null, size = 20) {
    this.scene = scene;
    this.classType = classType;
    this.group = group;
    this.pool = [];

    // 预创建对象
    for (let i = 0; i < size; i++) {
      this.createNewObject();
    }
  }

  /**
   * 创建新对象
   */
  createNewObject() {
    const obj = new this.classType(this.scene, 0, 0);
    obj.setActive(false);
    obj.setVisible(false);

    if (this.group) {
      this.group.add(obj);
    }

    this.pool.push(obj);
    return obj;
  }

  /**
   * 从池中获取对象
   * @param {number} x - X坐标
   * @param {number} y - Y坐标
   * @param {Object} config - 配置参数
   * @returns {Object} 激活的对象
   */
  spawn(x, y, config = {}) {
    let obj = this.pool.find(o => !o.active);

    if (!obj) {
      obj = this.createNewObject();
    }

    obj.setActive(true);
    obj.setVisible(true);
    obj.setPosition(x, y);

    // 调用对象的spawn或reset方法
    if (obj.spawn) {
      obj.spawn(config);
    } else if (obj.reset) {
      obj.reset(config);
    }

    return obj;
  }

  /**
   * 将对象返回池中
   * @param {Object} obj - 要回收的对象
   */
  despawn(obj) {
    obj.setActive(false);
    obj.setVisible(false);

    if (obj.body) {
      obj.body.stop();
    }
  }

  /**
   * 获取池中所有激活的对象
   * @returns {Array} 激活对象数组
   */
  getActive() {
    return this.pool.filter(o => o.active);
  }

  /**
   * 清空池中所有对象
   */
  clear() {
    this.pool.forEach(obj => {
      if (obj.active) {
        this.despawn(obj);
      }
    });
  }

  /**
   * 获取池大小
   * @returns {number} 池中对象总数
   */
  getSize() {
    return this.pool.length;
  }

  /**
   * 获取激活对象数量
   * @returns {number} 激活对象数量
   */
  getActiveCount() {
    return this.getActive().length;
  }
}