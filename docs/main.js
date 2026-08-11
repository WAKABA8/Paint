const canvas = document.getElementById("canvas");
const engine = new Engine(canvas.transferControlToOffscreen());

canvas.addEventListener("pointerdown", event => { if (event.button == 0) engine.point(event.pointerId, event.offsetX, event.offsetY, 1) });
canvas.addEventListener("pointermove", event => engine.point(event.pointerId, event.offsetX, event.offsetY, 2));
canvas.addEventListener("pointerup", event => engine.point(event.pointerId, event.offsetX, event.offsetY, 3));
self.addEventListener("resize", event => engine.resize(window.innerWidth, window.innerHeight));

engine.resize(window.innerWidth, window.innerHeight);
engine.run();