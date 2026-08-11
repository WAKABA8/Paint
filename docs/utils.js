const SEG = new Int32Array(11);
const BZR = new Float32Array(15);
const LRP = new Float32Array(21);

const init = () => {
  const length = LRP.length - 1;
  
  for (let i = 0; i <= length; ++i) {
    LRP[i] = i / length;
  }
};

class Utils {
  static within(value, start, end) {
    return value >= start && value < end || value >= end && value < start;
  }

  static finite(value) {
    return isFinite(value) ? value : 0;
  }

  static normal(value, length) {
    return Utils.finite(value / length);
  }

  static clamp(value, start, end) {
    return start <= end ? Math.max(start, Math.min(value, end)) : Math.max(end, Math.min(value, start));
  }

  static lerp(step, p0, p1) {
    return p0 + (p1 - p0) * step;
  }

  static lerp2(step, p0, p1, p2) {
    return Utils.lerp(step, Utils.lerp(step, p0, p1), Utils.lerp(step, p1, p2));
  }

  static lerp3(step, p0, p1, p2, p3) {
    return Utils.lerp2(step, Utils.lerp(step, p0, p1), Utils.lerp(step, p1, p2), Utils.lerp(step, p2, p3));
  }

  static segment(x0, y0, x1, y1, action = () => {}) {
    SEG[0] = x0;
    SEG[1] = y0;
    SEG[2] = x1;
    SEG[3] = y1;
    SEG[4] = Math.abs(SEG[2] - SEG[0]);
    SEG[5] = Math.abs(SEG[3] - SEG[1]);
    SEG[6] = x0 < x1 ? 1 : -1;
    SEG[7] = y0 < y1 ? 1 : -1;
    SEG[8] = SEG[4] - SEG[5];
    SEG[10] = 0;

    while (true) {
      ++SEG[10];

      action(SEG[0], SEG[1], SEG[10]);

      if (SEG[0] == SEG[2] && SEG[1] == SEG[3])
        return SEG[10];

      SEG[9] = SEG[8] << 1;

      if (SEG[9] > -SEG[5]) {
        SEG[8] -= SEG[5];
        SEG[0] += SEG[6];
      }

      if (SEG[9] < SEG[4]) {
        SEG[8] += SEG[4];
        SEG[1] += SEG[7];
      }
    }
  }
}

class Variable {
  static get UINT() { return new Variable(length => new Uint32Array(length)) }
  static get FLOAT() { return new Variable(length => new Float32Array(length)) }

  generator;
  data;
  index;
  capacity = 65536;

  constructor(generator) {
    this.generator = generator;
    this.clear();
  }

  add(value) {
    // Double the length of the array
    if (Utils.within(this.index, this.data.length, this.capacity)) {
      const old = this.data;

      this.data = this.generator(old.length << 1);
      this.data.set(old);
    }

    if (this.index < this.capacity) {
      this.data[this.index++] = value;
    }

    return this;
  }

  clear() {
    this.data = this.generator(256);
    this.index = 0;
  }

  for(action = () => {}) {
    const data = this.data;
    const length = Math.min(this.index, data.length);

    for (let i = 0; i < length; ++i) {
      action(data[i]);
    }
  }

  for2(action = () => {}) {
    const data = this.data;
    const length = Math.min(this.index, data.length) - 1;

    for (let i = 0; i < length; i += 2) {
      action(data[i], data[i + 1]);
    }
  }

  for3(action = () => {}) {
    const data = this.data;
    const length = Math.min(this.index, data.length) - 2;

    for (let i = 0; i < length; i += 3) {
      action(data[i], data[i + 1], data[i + 2]);
    }
  }

  stroke(action = () => {}) {
    const data = this.data;
    const length = Math.min(this.index, data.length) - 3;

    for (let i = 0; i < length; i += 2) {
      Utils.segment(data[i], data[i + 1], data[i + 2], data[i + 3], action);
    }
  }

  bezier(action = () => {}) {
    const wrapper = (x, y, count) => action(x, y, BZR[14] + count);
    const length = Math.min(this.index, this.data.length) - 2;
    const data = this.generator(length + 6);
    const steps = LRP.length - 1;

    // Setup bezier
    data.set(this.data.subarray(0, length + 4));
    data[length + 4] = data[length + 2];
    data[length + 5] = data[length + 3];

    BZR[11] = BZR[12] = BZR[13] = BZR[14] = 0;

    for (let i = 0; i < length; i += 2) {
      BZR[8] = BZR[10];
      BZR[9] = BZR[11];

      BZR[10] = data[i + 4] - data[i];
      BZR[11] = data[i + 5] - data[i + 1];

      BZR[12] = Math.hypot(BZR[10], BZR[11]);
      
      BZR[10] = Utils.normal(BZR[10], BZR[12]);
      BZR[11] = Utils.normal(BZR[11], BZR[12]);

      BZR[13] = Math.hypot(data[i + 2] - data[i], data[i + 3] - data[i + 1]) / 4;

      BZR[0] = data[i];
      BZR[1] = data[i + 1];
      BZR[2] = data[i] + BZR[8] * BZR[13];
      BZR[3] = data[i + 1] + BZR[9] * BZR[13];
      BZR[4] = data[i + 2] - BZR[10] * BZR[13];
      BZR[5] = data[i + 3] - BZR[11] * BZR[13];
      BZR[6] = data[i + 2];
      BZR[7] = data[i + 3];

      for (let j = 0; j < steps; ++j) {
        BZR[14] += Utils.segment(
          Utils.lerp3(LRP[j], BZR[0], BZR[2], BZR[4], BZR[6]),
          Utils.lerp3(LRP[j], BZR[1], BZR[3], BZR[5], BZR[7]),
          Utils.lerp3(LRP[j + 1], BZR[0], BZR[2], BZR[4], BZR[6]),
          Utils.lerp3(LRP[j + 1], BZR[1], BZR[3], BZR[5], BZR[7]),
          wrapper
        );
      }
    }

    return BZR[14];
  }
}

init();