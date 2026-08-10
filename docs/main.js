const paint = new Paint(document.getElementById("canvas").transferControlToOffscreen());

self.addEventListener("resize", event => paint.resize(window.innerWidth, window.innerHeight));

paint.resize(window.innerWidth, window.innerHeight);
paint.run();