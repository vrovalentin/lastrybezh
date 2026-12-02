"use strict";

const canvas = document.querySelector("#battlefield");
const roadWidth = 160;
function mapX(x) {
  return x <= 210 ? x : 210 + (x - 210) * (canvas.width - 210) / 750;
}

const routeWaypoints = [
  [-30, 210], [119, 210], [203, 245], [275, 245], [340, 214],
  [368, 161], [432, 144], [499, 170], [529, 226], [520, 281],
  [550, 335], [619, 366], [704, 366], [763, 401], [856, 401]
];
const route = [
  [1150, 478], [1067, 445], [980, 455], [899, 450], [837, 433],
  [788, 378], [738, 370], [681, 409], [595, 440], [547, 459],
  [505, 476], [460, 493], [408, 503], [350, 496], [281, 483]
];
const ctx = canvas.getContext("2d");
const terrain = document.createElement("canvas");
terrain.width = canvas.width;
terrain.height = canvas.height;
const land = terrain.getContext("2d");
const segments = [];
let routeLength = 0;
for (let i = 1; i < route.length; i++) {
  const [x, y] = route[i - 1];
  const [endX, endY] = route[i];
  const dx = endX - x;
  const dy = endY - y;
  const [waypointX, waypointY] = routeWaypoints[i - 1];
  const [nextWaypointX, nextWaypointY] = routeWaypoints[i];
  // Combat distances stay tied to the route as the map artwork scales.
  const length = Math.hypot(nextWaypointX - waypointX, nextWaypointY - waypointY);
  segments.push({ x, y, dx, dy, length, start: routeLength });
  routeLength += length;
}
const lines = [
  { name: "Обоз", waypoint: 3 },
  { name: "Средний рубеж", waypoint: 8 },
  { name: "Ворота", waypoint: 13 }
].map((line, index) => ({
  ...line, index, x: route[line.waypoint][0], y: route[line.waypoint][1],
  progress: segments[line.waypoint].start
}));
const coverStart = lines.at(-1).progress - 80;
const wagonLift = 88;
const towers = [
  { x: 199, y: 117, radius: 39, height: 190 },
  { x: 268, y: 237, radius: 43.5, height: 247 },
  { x: 201, y: 456, radius: 58.5, height: 176 },
  { x: 61, y: 564, radius: 51, height: 143 }
];
const rampartPlatforms = [[149, 65], [108, 529]];
const towerPositions = [rampartPlatforms[0], ...towers.map(({ x, y }) => [x, y]), rampartPlatforms[1]];
const bastionBounds = { x: 0, y: 0, width: 337, height: canvas.height };
const courtyardPositions = [290, 365, 440].flatMap(y => [[49, y], [127, y]]);

function routePosition(distance) {
  const along = Math.min(routeLength, Math.max(0, distance));
  const segment = segments.find(s => along <= s.start + s.length) || segments.at(-1);
  const ratio = (along - segment.start) / segment.length;
  return [segment.x + segment.dx * ratio, segment.y + segment.dy * ratio];
}

function roadDistance(x, y) {
  let nearest = Infinity;
  for (const s of segments) {
    const ratio = Math.min(1, Math.max(0, ((x - s.x) * s.dx + (y - s.y) * s.dy) / (s.dx ** 2 + s.dy ** 2)));
    nearest = Math.min(nearest, Math.hypot(x - s.x - s.dx * ratio, y - s.y - s.dy * ratio));
  }
  return nearest;
}

function roadOutline(width) {
  const normals = segments.map(({ dx, dy }) => {
    const length = Math.hypot(dx, dy);
    return [-dy / length, dx / length];
  });
  const offsets = route.map(([x, y], index) => {
    const before = normals[Math.max(0, index - 1)];
    const after = normals[Math.min(index, normals.length - 1)];
    const taper = index === route.length - 1 ? .28 : index === route.length - 2 ? .8 : 1;
    const scale = width * .5 * taper / (1 + before[0] * after[0] + before[1] * after[1]);
    return { x, y, dx: (before[0] + after[0]) * scale, dy: (before[1] + after[1]) * scale };
  });
  return offsets.map(({ x, y, dx, dy }) => [x + dx, y + dy])
    .concat(offsets.reverse().map(({ x, y, dx, dy }) => [x - dx, y - dy]));
}

const roadSurface = roadOutline(roadWidth - 14);

function clipToRoad(g) {
  g.beginPath();
  g.moveTo(...roadSurface[0]);
  for (const point of roadSurface.slice(1)) g.lineTo(...point);
  g.closePath();
  g.clip();
}

let seed = 1071;
function noise() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}

function shape(g, color, points) {
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(...points[0]);
  for (const point of points.slice(1)) g.lineTo(...point);
  g.closePath();
  g.fill();
}

function ellipse(g, color, x, y, rx, ry) {
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  g.fill();
}

function pine(x, y, size, shade) {
  land.save();
  land.translate(x, y);
  land.scale(size, size);
  ellipse(land, "#34583560", 11, 1, 25, 8);
  land.fillStyle = "#79603e";
  land.fillRect(-3, -15, 6, 17);
  const greens = [
    ["#376147", "#668f54"], ["#426c4c", "#759b57"],
    ["#4a7349", "#85a65c"], ["#54794b", "#9ab36a"]
  ][shade];
  for (const [top, width, bottom] of [[-56, 19, -10], [-67, 15, -24], [-76, 11, -41]]) {
    shape(land, greens[0], [[0, top], [width, bottom], [2, bottom + 4], [-width, bottom]]);
    shape(land, greens[1], [[0, top], [-2, bottom + 4], [-width, bottom]]);
  }
  land.restore();
}

function rock(x, y, scale) {
  land.save();
  land.translate(x, y);
  land.scale(scale, scale);
  ellipse(land, "#42583b66", 7, 4, 25, 8);
  shape(land, "#7b8977", [[-23, 2], [-17, -10], [-5, -15], [15, -12], [24, -2], [17, 8], [-8, 9]]);
  shape(land, "#c1bca4", [[-23, 2], [-17, -10], [-5, -15], [15, -12], [9, -2], [-11, 5]]);
  shape(land, "#98a48e", [[9, -2], [15, -12], [24, -2], [17, 8], [-8, 9]]);
  land.restore();
}

function stoneMasonry(points, gradient) {
  shape(land, gradient, points);
  land.save();
  land.clip();
  const left = Math.floor(Math.min(...points.map(([x]) => x)));
  const right = Math.ceil(Math.max(...points.map(([x]) => x)));
  const top = Math.max(0, Math.floor(Math.min(...points.map(([, y]) => y))));
  const bottom = Math.min(canvas.height, Math.ceil(Math.max(...points.map(([, y]) => y))));
  for (let y = top, row = 0; y < bottom; y += 13, row++) {
    land.fillStyle = "#52605557";
    land.fillRect(left, y, right - left, 1);
    for (let x = left + (row % 2) * 9, col = 0; x < right; x += 19, col++) {
      land.fillStyle = "#5a67575c";
      land.fillRect(x, y + 1, 1, 12);
      land.fillStyle = (row * 3 + col * 7) % 5 < 2 ? "#fff4d850" : "#e7edd635";
      land.fillRect(x + 1, y + 1, 16, 2);
    }
  }
  land.restore();
}

function drawCurtain(from, to, width) {
  const { x, y, height } = from;
  const dx = to.x - x;
  const dy = to.y - y;
  const face = land.createLinearGradient(x, Math.min(y, to.y), x - 30, Math.max(y + height, to.y + to.height));
  face.addColorStop(0, "#dbd6bf");
  face.addColorStop(.62, "#b9bba5");
  face.addColorStop(1, "#8f9c86");
  stoneMasonry([[x, y], [to.x, to.y], [to.x, to.y + to.height], [x, y + height]], face);
  shape(land, "#6e806c", [[x, y + height - 13], [to.x, to.y + to.height - 13], [to.x, to.y + to.height], [x, y + height]]);
  shape(land, "#ece2c8", [[x - width, y - 9], [x, y], [to.x, to.y], [to.x - width, to.y - 9]]);
  shape(land, "#8f9d83", [[x, y], [to.x, to.y], [to.x, to.y + 5], [x, y + 5]]);

  const distance = Math.hypot(dx, dy);
  for (let along = 10; along < distance - 8; along += 17) {
    const bx = x + dx * along / distance;
    const by = y + dy * along / distance;
    land.fillStyle = "#9ba28a";
    land.fillRect(bx - 4, by - 6, 9, 9);
    land.fillStyle = "#e7ddbf";
    land.fillRect(bx - 4, by - 7, 8, 3);
  }
}

function drawStonePlatform(x, y, radius) {
  const depth = radius * .36;
  ellipse(land, "#7e8b75", x, y + 4, radius + 2, depth + 3);
  ellipse(land, "#ebe0c3", x, y, radius + 2, depth + 2);
  ellipse(land, "#adb29a", x, y - .8, radius - 4, depth - 1.5);
  return depth;
}

function drawRoundTower({ x, y, radius, height }) {
  const base = y + height;
  const foot = radius + height * .045;
  const light = land.createLinearGradient(x - foot, y, x + foot, y + 14);
  light.addColorStop(0, "#c4c6b0");
  light.addColorStop(.33, "#e0dbc4");
  light.addColorStop(.61, "#b4bdac");
  light.addColorStop(1, "#819684");
  const silhouette = [[x - radius, y], [x + radius, y], [x + foot, base - 1], [x + foot * .69, base + 7], [x, base + 11], [x - foot * .72, base + 6], [x - foot, base - 1]];
  stoneMasonry(silhouette, light);
  shape(land, "#4d67543b", [[x + radius * .42, y], [x + radius, y], [x + foot, base - 1], [x + foot * .69, base + 7], [x + foot * .28, base + 9]]);
  const rim = drawStonePlatform(x, y, radius);

  const stones = Math.round(radius / 3) + 1;
  for (let i = 0; i < stones; i++) {
    const angle = i * Math.PI * 2 / stones;
    const bx = x + Math.cos(angle) * (radius - 1);
    const by = y + Math.sin(angle) * rim;
    land.fillStyle = "#c2c2ac";
    land.fillRect(bx - 2.7, by - 7, 5.4, 8);
    land.fillStyle = "#f5e8ca";
    land.fillRect(bx - 2.7, by - 8, 5.4, 2);
  }
  for (const offset of [height * .28, height * .51]) {
    arch(x + radius * .12, y + offset, 4.6, y + offset + 13, "#a1a38c");
    arch(x + radius * .12, y + offset + 2, 2.9, y + offset + 11, "#263730");
  }
}

function arch(x, spring, radius, base, color) {
  land.fillStyle = color;
  land.beginPath();
  land.arc(x, spring, radius, Math.PI, 0);
  land.lineTo(x + radius, base);
  land.lineTo(x - radius, base);
  land.closePath();
  land.fill();
}

function drawBastion() {
  const [back, gate, bend, front] = towers;
  const farEnd = { x: 64, y: -23, height: 151 };
  for (const { x, y, radius, height } of towers) {
    ellipse(land, "#385a3e72", x + 22, y + height + 7, radius * 1.55, 20);
  }
  drawCurtain(farEnd, back, 27);
  drawRoundTower(back);
  drawCurtain(back, gate, 23);
  drawCurtain(gate, bend, 24);
  drawRoundTower(gate);
  drawCurtain(bend, front, 22);
  drawRoundTower(bend);
  drawRoundTower(front);
  for (const [x, y] of rampartPlatforms) drawStonePlatform(x, y, 28);

  const [x, y] = route.at(-1);
  shape(land, "#bcac85", [[x - 18, y - 10], [x + 26, y - 6], [x + 46, y + 10], [x + 14, y + 17], [x - 9, y + 10]]);
  arch(x, y - 23, 27, y + 8, "#424b3f");
  arch(x, y - 23, 24, y + 7, "#b4ac8f");
  arch(x, y - 22, 19, y + 7, "#212920");
  land.save();
  land.clip();
  land.fillStyle = "#927a54";
  for (let dx = -16; dx <= 16; dx += 5.5) land.fillRect(x + dx, y - 42, 1.8, 49);
  for (const dy of [-21, -9, 2]) land.fillRect(x - 19, y + dy, 38, 2);
  land.restore();
  for (const dx of [-28, 29]) {
    const glow = land.createRadialGradient(x + dx, y - 11, 1, x + dx, y - 11, 17);
    glow.addColorStop(0, "#ffc76a9c");
    glow.addColorStop(1, "#ffc76a00");
    ellipse(land, glow, x + dx, y - 11, 17, 17);
    ellipse(land, "#f9cc79", x + dx, y - 12, 2, 4.5);
  }
}

function drawCourtyard() {
  const court = [[11, 270], [74, 237], [136, 251], [173, 301], [176, 456], [145, 482], [58, 495], [12, 467]];
  shape(land, "#708669", court.map(([x, y]) => [x + 5, y + 7]));
  shape(land, "#a2a88a", court);
  land.save();
  land.clip();
  for (let y = 245, row = 0; y < 496; y += 11, row++) {
    for (let x = 11 + (row % 2) * 10, col = 0; x < 176; x += 19, col++) {
      land.fillStyle = (row + col * 3) % 4 === 0 ? "#a5a38b5c" : "#a7ac8950";
      land.fillRect(x, y, 16, 8);
    }
  }
  land.restore();
}

function drawCover(g, highlight) {
  g.save();
  clipToRoad(g);
  g.lineJoin = "round";
  g.beginPath();
  g.moveTo(...routePosition(coverStart));
  for (const point of route.slice(lines.at(-1).waypoint - 1, -1)) g.lineTo(...point);
  g.lineTo(...routePosition(routeLength - 71));
  g.lineWidth = 114;
  g.strokeStyle = highlight ? "#a36e3d62" : "#b17b403d";
  g.stroke();
  g.setLineDash([7, 5]);
  g.lineWidth = 2;
  g.strokeStyle = highlight ? "#fff5d0" : "#795533a3";
  g.stroke();
  g.restore();
}

function drawWagon() {
  const { x, y } = lines[0];
  const wagonY = y - wagonLift;
  ellipse(land, "#141b15c0", x - 10, wagonY + 13, 50, 12);
  land.fillStyle = "#a78259";
  land.fillRect(x - 42, wagonY + 2, 24, 3);
  for (const leg of [x - 52, x - 45, x - 31, x - 26]) {
    shape(land, "#423228", [[leg, wagonY + 2], [leg + 4, wagonY + 2], [leg + 2, wagonY + 13], [leg - 2, wagonY + 13]]);
  }
  ellipse(land, "#865942", x - 40, wagonY, 16, 8);
  ellipse(land, "#b17d5d", x - 41, wagonY - 3, 13, 4);
  shape(land, "#8f6249", [[x - 49, wagonY + 1], [x - 56, wagonY - 12], [x - 54, wagonY - 20], [x - 51, wagonY - 13], [x - 43, wagonY - 1]]);
  ellipse(land, "#a37352", x - 57, wagonY - 9, 6, 4);
  ellipse(land, "#24231e", x - 57, wagonY - 11, 1, 1);
  shape(land, "#3b3027", [[x - 53, wagonY - 18], [x - 46, wagonY - 9], [x - 42, wagonY - 1], [x - 49, wagonY - 6]]);
  land.fillStyle = "#5a3c2b";
  land.fillRect(x - 47, wagonY - 6, 4, 12);
  land.fillStyle = "#4b3424";
  land.fillRect(x - 22, wagonY - 7, 44, 20);
  land.fillStyle = "#a57b49";
  land.fillRect(x - 21, wagonY - 12, 42, 16);
  for (const wheel of [x - 14, x + 14]) {
    ellipse(land, "#25231d", wheel, wagonY + 12, 8, 8);
    ellipse(land, "#ad855b", wheel, wagonY + 12, 5, 5);
    land.fillStyle = "#4a3829";
    land.fillRect(wheel - 1, wagonY + 7, 2, 10);
    land.fillRect(wheel - 5, wagonY + 11, 10, 2);
    ellipse(land, "#d3a365", wheel, wagonY + 12, 2, 2);
  }
  land.fillStyle = "#dab074";
  land.fillRect(x - 16, wagonY - 16, 13, 12);
  land.fillStyle = "#bd905c";
  land.fillRect(x + 1, wagonY - 19, 15, 15);
  land.fillStyle = "#724d31";
  land.fillRect(x - 12, wagonY - 16, 2, 13);
  land.fillRect(x + 6, wagonY - 19, 2, 15);
  land.fillRect(x - 20, wagonY + 1, 40, 2);
}

function paintTerrain() {
  const background = land.createLinearGradient(0, 0, canvas.width, canvas.height);
  background.addColorStop(0, "#c8d59b");
  background.addColorStop(.43, "#b0c783");
  background.addColorStop(1, "#8cad72");
  land.fillStyle = background;
  land.fillRect(0, 0, canvas.width, canvas.height);

  for (const points of [
    [[0, 0], [285, 0], [180, 88], [64, 116], [0, 98]],
    [[509, 0], [960, 0], [960, 204], [859, 180], [730, 118], [650, 100]],
    [[0, 440], [161, 400], [250, 440], [390, 620], [0, 620]],
    [[596, 620], [697, 524], [814, 528], [960, 478], [960, 620]]
  ]) shape(land, "#6c956b66", points.map(([x, y]) => [mapX(x), y / 620 * canvas.height]));

  const sunlight = land.createRadialGradient(480, 150, 30, 480, 210, 520);
  sunlight.addColorStop(0, "#fff7ba56");
  sunlight.addColorStop(1, "#fff7ba00");
  land.fillStyle = sunlight;
  land.fillRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < 5000; i++) {
    const x = noise() * canvas.width;
    const y = noise() * canvas.height;
    const spread = noise() * 11 + 1;
    ellipse(land, i % 3 ? "#f2eab241" : "#537e4a36", x, y, spread, spread * .29);
  }
  for (const [inset, color] of [[0, "#938356"], [8, "#b9a375"], [22, "#d6bc8b"], [43, "#e6cf9e"]]) {
    shape(land, color, roadOutline(roadWidth - inset));
  }
  land.save();
  clipToRoad(land);
  for (let i = 0; i < 1260; i++) {
    const [x, y] = routePosition(noise() * routeLength);
    const offsetX = (noise() - .5) * 100;
    const offsetY = (noise() - .5) * 142;
    const width = 1 + noise() * 4;
    ellipse(land, i % 2 ? "#fff1cb83" : "#94745254", x + offsetX, y + offsetY, width, width * .36);
  }
  land.restore();

  const scenery = [];
  const wagon = lines[0];
  for (let i = 0; i < 390; i++) {
    const x = noise() * (canvas.width + 30) - 15;
    const y = noise() * (canvas.height + 60);
    const dense = y < 109 || y > 565 || (x < 320 && y < 265) || (x > mapX(777) && y > 385);
    if (roadDistance(x, y) < roadWidth / 2 + 26 || x < bastionBounds.width + 8 ||
        (Math.abs(x - wagon.x) < 85 && Math.abs(y - wagon.y + wagonLift - 6) < 48)) continue;
    if (!dense && noise() > .10) continue;
    scenery.push({ x, y, size: .42 + noise() * .7, shade: Math.floor(noise() * 4), stone: i % 7 === 0 });
  }
  scenery.sort((a, b) => a.y - b.y);
  for (const item of scenery) {
    if (item.stone) rock(item.x, item.y, item.size);
    else pine(item.x, item.y, item.size, item.shade);
  }
  drawCourtyard();
  drawBastion();
  drawWagon();
  const vignette = land.createRadialGradient(canvas.width / 2, canvas.height / 2, 200, canvas.width / 2, canvas.height / 2, 660);
  vignette.addColorStop(0, "#3c584000");
  vignette.addColorStop(1, "#3c584035");
  land.fillStyle = vignette;
  land.fillRect(0, 0, canvas.width, canvas.height);
}

paintTerrain();
