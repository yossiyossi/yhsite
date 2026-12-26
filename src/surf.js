const canvas = document.getElementById("surf");
const ctx = canvas.getContext("2d");
const motion = matchMedia("(prefers-reduced-motion: no-preference)");
const ink = getComputedStyle(canvas).getPropertyValue("--green").trim();
// Stable launch positions and speeds keep the spray continuous between frames.
const spray = Array.from({ length: 1100 }, (_, i) => ({
  plume: i % 2 === 0,
  offset: i * 0.618,
  speed: 0.54 + 0.13 * Math.sin(i),
  spread: Math.sin(i * 348.43),
  drift: Math.cos(i * 57.27),
  noise: Math.sin(i * 43.8),
  size: 1.6 + 1.2 * Math.sin(i * 0.77)
}));
const width = 520;
const height = 380;
let strands = 54;
let visible = false;
let frame;
let previous = 0;
let time = 0;

function stroke(opacity, weight = 1) {
  ctx.globalAlpha = opacity;
  ctx.lineWidth = weight;
  ctx.stroke();
}

function horizon() {
  // Keep the sun still while the water beneath it shimmers.
  ctx.beginPath();
  ctx.arc(427, 183, 43, 0, Math.PI * 2);
  stroke(0.75, 1.25);
  for (let i = 0; i < 13; i++) {
    const y = 4 + i * 3.2;
    const span = Math.sqrt(43 * 43 - y * y);
    ctx.beginPath();
    ctx.moveTo(427 - span, 183 + y);
    ctx.lineTo(427 + span, 183 + y);
    stroke(0.13 + 0.035 * i);
  }
  for (let i = 0; i < 14; i++) {
    const y = 230 + i * 3.7;
    const start = 270 + 40 * Math.sin(i * 3.2 + time);
    ctx.beginPath();
    ctx.moveTo(start, y);
    ctx.bezierCurveTo(350, y + 4 * Math.sin(i - time), 450, y - 2, 520, y);
    stroke(0.26);
    const x = 427 + Math.sin(i * 3.7 + time * 0.6) * 19;
    const size = 30 - i * 1.8 + Math.sin(i + time) * 6;
    ctx.beginPath();
    ctx.moveTo(x - size, y);
    ctx.lineTo(x + size, y);
    stroke(0.55, 1.2);
  }
}

// The lip pitches forward slightly after the swell peaks.
function waveAt(seconds) {
  const swell = Math.sin(seconds * 0.94);
  const surge = Math.sin(seconds * 0.94 - 1.2);
  return {
    crestX: 244 + surge * 14,
    crestY: 85 - swell * 12,
    lipX: 322 + surge * 18,
    lipY: 206 + surge * 16 - swell * 10
  };
}

function draw() {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = ink;
  ctx.strokeStyle = ink;
  ctx.lineCap = "round";
  horizon();

  const { crestX, crestY, lipX, lipY } = waveAt(time);

  const face = ctx.createLinearGradient(0, 60, 0, 345);
  face.addColorStop(0, ink);
  face.addColorStop(0.62, ink);
  face.addColorStop(1, "transparent");
  ctx.strokeStyle = face;
  // Each line follows the water from the trough up the face and over the lip.
  for (let i = 0; i <= strands; i++) {
    const t = i / strands;
    const ripple = Math.sin(t * 22 + time * 1.6);
    const x = crestX + 4 * t + ripple * 1.5 * t;
    const y = crestY + 61 * t + ripple * 1.2 * t;
    const fx = lipX - 34 * t + 5 * Math.sin(t * 16 + time) + 4 * Math.cos(t * 40 - time);
    const fy = lipY - 6 * t + 6 * Math.sin(t * 28 - time * 2) + 6 * Math.cos(t * 53 - time) + 3 * Math.sin(t * 110);
    const startX = -15 + 575 * t ** 1.7;
    ctx.beginPath();
    ctx.moveTo(startX, 246 + 99 * Math.sin(t * 2.6) + ripple * 6);
    ctx.bezierCurveTo(136 - 52 * t, 230 + 110 * t + 14 * ripple, 95 + 42 * t, y, x, y);
    ctx.bezierCurveTo(x + 69 - 29 * t, y, lipX + 59 - 56 * t, lipY - 60 - 6 * t, fx, fy);
    stroke(0.62 + 0.17 * Math.cos(t * 17 + time * 1.6), (i === 0 ? 1.7 : 0.98) * 54 / strands);
  }

  ctx.strokeStyle = ink;
  for (let i = 0; i < 19; i++) {
    const phase = i * 0.34 + time;
    const y = 289 + i * 3.9;
    ctx.beginPath();
    ctx.moveTo(0, y + 12 * Math.sin(phase));
    ctx.bezierCurveTo(180, y - 34, 255, y + 62 * Math.cos(phase), 520, y + 13 * Math.cos(phase));
    stroke(0.36 - 0.017 * i);
  }

  drawSpray();
}

function drawSpray() {
  for (const { plume, offset, speed, spread, drift, noise, size } of spray) {
    const age = (offset + time * speed) % 1;
    // Once airborne, a droplet follows its own arc from the point of release.
    const launch = waveAt(time - age / speed);
    let x, y;
    if (plume) {
      x = launch.crestX + 40 * spread + 30 * noise - age * (144 + 69 * drift);
      y = launch.crestY + 17 * spread * spread + 8 * drift - (85 + drift * 40 + 39 * noise) * age + 122 * age * age;
    } else {
      x = launch.lipX - 17 + 17 * spread + 14 * noise - (32 + 35 * drift) * age;
      y = launch.lipY - 11 + 10 * drift + 9 * spread + 54 * age + 59 * age * age;
    }
    ctx.globalAlpha = 0.92 * (1 - age);
    ctx.fillRect(x, y, size, size);
  }
}

function animate(now) {
  if (now - previous >= 1000 / 30) {
    time += Math.min(now - previous, 50) / 1000;
    previous = now;
    draw();
  }
  frame = requestAnimationFrame(animate);
}

function updateMotion() {
  cancelAnimationFrame(frame);
  if (visible && motion.matches) frame = requestAnimationFrame(animate);
}

new ResizeObserver(() => {
  // Thin the contours on small screens to avoid interference patterns.
  strands = Math.max(28, Math.min(54, Math.round(canvas.clientWidth / 8)));
  const scale = Math.max(1, canvas.clientWidth * 2 / width);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  draw();
}).observe(canvas);

new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  updateMotion();
}).observe(canvas);

motion.addEventListener("change", updateMotion);
