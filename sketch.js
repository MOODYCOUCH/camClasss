let video;
let shards = [];
let prevFrame = [];

let camW = 80;
let camH = 60;

let spacing = 18;
let fade = 25;

function setup() {
  createCanvas(windowWidth, windowHeight);
  video = createCapture(VIDEO);
  video.size(camW, camH);
  video.hide();

  buildShards();
  background(0);
}

function draw() {
  background(0, fade);

  video.loadPixels();

  if (video.pixels.length > 0) {
    for (let s of shards) {
      s.sample();
      s.move();
      s.display();
    }

    prevFrame = video.pixels.slice();
  }
}

function buildShards() {
  shards = [];

  for (let y = spacing * 0.5; y < height; y += spacing) {
    for (let x = spacing * 0.5; x < width; x += spacing) {
      shards.push(new SignalShard(x, y));
    }
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  buildShards();
}

function mousePressed() {
  for (let s of shards) {
    s.explode();
  }
}

class SignalShard {
  constructor(x, y) {
    this.homeX = x;
    this.homeY = y;

    this.x = x;
    this.y = y;

    this.vx = 0;
    this.vy = 0;

    this.angle = random(TWO_PI);
    this.spin = random(-0.05, 0.05);

    this.length = random(4, 10);

    this.pull = 0;
    this.motion = 0;

    this.brightness = random(40, 80);
    this.targetBrightness = this.brightness;
  }

  sample() {
    let vx = floor(map(this.homeX, 0, width, camW - 1, 0));
    let vy = floor(map(this.homeY, 0, height, 0, camH - 1));

    vx = constrain(vx, 0, camW - 1);
    vy = constrain(vy, 0, camH - 1);

    let i = (vx + vy * camW) * 4;

    let r = video.pixels[i];
    let g = video.pixels[i + 1];
    let b = video.pixels[i + 2];

    let bright = (r + g + b) / 3;
    let darkness = 255 - bright;

    this.pull = darkness / 255;

    if (prevFrame.length === video.pixels.length) {
      let pr = prevFrame[i];
      let pg = prevFrame[i + 1];
      let pb = prevFrame[i + 2];
      let prevBright = (pr + pg + pb) / 3;
      this.motion = abs(bright - prevBright) / 255;
    } else {
      this.motion = 0;
    }

    this.targetBrightness = lerp(30, 255, this.pull + this.motion);
  }

  move() {
    let cx = width / 2;
    let cy = height / 2;

    let dx = cx - this.homeX;
    let dy = cy - this.homeY;

    let tx = this.homeX + dx * this.pull * 0.12;
    let ty = this.homeY + dy * this.pull * 0.12;

    this.vx += (tx - this.x) * 0.04;
    this.vy += (ty - this.y) * 0.04;

    this.vx += random(-0.05, 0.05);
    this.vy += random(-0.05, 0.05);

    this.vx *= 0.88;
    this.vy *= 0.88;

    this.x += this.vx;
    this.y += this.vy;

    this.spin += random(-0.002, 0.002) + this.motion * random(-0.04, 0.04);
    this.spin = constrain(this.spin, -0.15, 0.15);
    this.angle += this.spin;

    this.brightness = lerp(this.brightness, this.targetBrightness, 0.2);
  }

  display() {
    stroke(this.brightness);
    strokeWeight(1.2);

    let x1 = this.x + cos(this.angle) * this.length * 0.5;
    let y1 = this.y + sin(this.angle) * this.length * 0.5;

    let x2 = this.x - cos(this.angle) * this.length * 0.5;
    let y2 = this.y - sin(this.angle) * this.length * 0.5;

    line(x1, y1, x2, y2);
  }

  explode() {
    let a = random(TWO_PI);
    let f = random(5, 12);

    this.vx += cos(a) * f;
    this.vy += sin(a) * f;

    this.spin += random(-0.4, 0.4);
  }
}