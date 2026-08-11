class Component {
  update(paint, step) {}

  draw(paint, step) {}
}

class Canvas extends Component {
  canvas;
  context;

  constructor(source) {
    super();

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

class Engine extends Canvas {
  pointers;
  completes;
  components;

  intervalId;
  requiresRefresh;

  foregroundColor;
  backgroundColor;

  constructor(source) {
    super(source);

    this.pointers = new Map();
    this.completes = new Set();
    this.components = new Map();

    this.foregroundColor = "white";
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
      // Update components
      this.update(this, frame / fps);

      // Draw components
      if (this.requiresRefresh) {
        this.draw(this, frame / fps);

        this.requiresRefresh = false;
      }
      
      // Clear pointers
      if (this.completes.size > 0) {
        for (let id of this.completes) {
          this.context.fillStyle = "rgb(64, 64, 64)";

          this.pointers.get(id).bezier((x, y, count) => {
            this.context.fillRect(x - 1, y - 1, 3, 3);
            console.log(count);
          });

          this.pointers.delete(id);
        }

        this.completes.clear();
      }

      if (++frame > fps) {
        frame = 0;
      }
    }, 1000 / fps);
  }

  stop() {
    self.clearInterval(this.intervalId);
  }

  update(paint, step) {
    // Update all components
    this.components.forEach(component => component.update(this.paint, frame / fps));
  }

  draw(paint, step) {
    this.clear();

    // Draw background
    this.context.fillStyle = this.backgroundColor;
    this.context.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw all components
    this.components.forEach(component => component.draw(this.paint, frame / fps));
  }

  refresh() {
    this.requiresRefresh = true;
  }
  
  point(id, x, y, state) {
    switch (state) {
      case 1:
        this.pointers.set(id, Variable.FLOAT.add(x).add(y));

        break;
      case 2:
        if (this.pointers.has(id))
          this.pointers.get(id).add(x).add(y);

        break;
      case 3:
        if (this.pointers.has(id)) {
          this.completes.add(id);
        }

        break;
    }
  }
}