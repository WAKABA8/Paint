class Canvas {
  canvas;
  context;

  constructor(source) {
    this.canvas = source;
    this.context = source instanceof OffscreenCanvas ? source.getContext("2d") : null;
  }

  resize(width, height) {
    this.canvas.width = width;
    this.canvas.height = height;
  }

  clear() {
    this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.context.beginPath();
  }
}

class Component {
  update(paint, step = 1) {}

  draw(paint, step = 1) {}
}

class Paint extends Canvas {
  pointers;
  components;

  intervalId;
  requiresRefresh;

  backgroundColor;

  constructor(source) {
    super(source);

    this.pointers = new Map();
    this.components = new Map();
    this.backgroundColor = "black";
  }

  resize(width, height) {
    super.resize(width, height);
    this.refresh();
  }

  run(fps = 60) {
    let frame = 0;

    this.stop();

    this.intervalId = self.setInterval(() => {
      // Update all components
      this.components.forEach(component => component.update(this.paint, frame / fps));

      // Draw all components
      if (this.requiresRefresh) {
        this.clear();

        // Draw background
        this.context.fillStyle = this.backgroundColor;
        this.context.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.components.forEach(component => component.draw(this.paint, frame / fps));

        this.requiresRefresh = false;
      }

      if (++frame > fps) {
        frame = 0;
      }
    }, 1000 / fps);
  }

  stop() {
    self.clearInterval(this.intervalId);
  }

  refresh() {
    this.requiresRefresh = true;
  }
}