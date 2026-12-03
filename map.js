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
const isoAngle = Math.PI / 6;
const isoCos = Math.cos(isoAngle);
const isoSin = Math.sin(isoAngle);
const bastionShift = canvas.width * .10;
const bastionBow = 134;
function bastionArc(angle) {
  return [bastionShift + 83 + bastionBow * Math.cos(angle), 401 + 229 * Math.sin(angle)];
}

const gateStart = [bastionShift + 274, 373];
const gateEnd = [bastionShift + 213, 431];
const gatePoint = gateStart.map((coordinate, axis) => (coordinate + gateEnd[axis]) / 2);
const innerGatePoint = [bastionShift + 173, 400];
const donjonPoint = [bastionShift + 62, 306];
const route = [
  [1150, 478], [1067, 445], [980, 455], [899, 450], [837, 433],
  [788, 378], [738, 370], [681, 409], [595, 440], [547, 459],
  [505, 476], [461, 461], [419, 436], [390, 418], gatePoint
];
const ctx = canvas.getContext("2d");
const terrain = document.createElement("canvas");
terrain.width = canvas.width;
terrain.height = canvas.height;
const land = terrain.getContext("2d");
const citadelLayer = document.createElement("canvas");
citadelLayer.width = canvas.width;
citadelLayer.height = canvas.height;
const citadelArt = citadelLayer.getContext("2d");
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
const citadelTowers = [-Math.PI / 2, -.91, -.29, .29, .91, Math.PI / 2].map((angle, index) => {
  const [x, base] = bastionArc(angle);
  const banner = index === 2 || index === 3;
  const height = banner ? 128 : 113;
  return { angle, x, base, y: base - height, height, radius: banner ? 32 : 30, banner };
});
const towerPositions = citadelTowers.map(({ x, y }) => [x, y]);
const bastionBounds = { x: bastionShift + 25, y: 33, width: 258, height: 629 };
const courtyardPositions = [337, 390, 443].flatMap(y => [[bastionShift + 77, y], [bastionShift + 127, y]]);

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


const stone = {
  west: "#999c8b", east: "#b9b59d", cap: "#e9ddbd",
  walk: "#b6b39a", shade: "#686f62", banner: "#326d76", gold: "#e9bc69"
};

function citadelShape(color, coordinates) {
  shape(citadelArt, color, coordinates.map(([x, y, z = 0]) => [x, y - z]));
}

function towerShell(x, y, width, depth, height) {
  const base = y + height;
  citadelArt.beginPath();
  citadelArt.moveTo(x - width, y);
  citadelArt.lineTo(x - width, base);
  citadelArt.ellipse(x, base, width, depth, 0, Math.PI, 0, true);
  citadelArt.lineTo(x + width, y);
  citadelArt.ellipse(x, y, width, depth, 0, 0, Math.PI);
  citadelArt.closePath();
}

function drawCitadelTower({ x, y, radius, height, banner }) {
  const width = Math.SQRT2 * isoCos * radius;
  const depth = Math.SQRT2 * isoSin * radius;
  const base = y + height;
  const masonry = citadelArt.createLinearGradient(x - width, y, x + width, y);
  masonry.addColorStop(0, "#a09d88");
  masonry.addColorStop(.36, "#ded4b8");
  masonry.addColorStop(.66, "#b8b69e");
  masonry.addColorStop(1, "#7b8c7e");
  ellipse(citadelArt, "#4b665946", x + 14, base + 6, width + 13, depth + 4);
  citadelArt.save();
  towerShell(x, y, width, depth, height);
  citadelArt.fillStyle = masonry;
  citadelArt.fill();
  citadelArt.clip();

  for (let offset = 8, row = 0; offset < height; offset += 10, row++) {
    citadelArt.beginPath();
    citadelArt.ellipse(x, y + offset, width, depth, 0, 0, Math.PI);
    citadelArt.strokeStyle = "#565d524a";
    citadelArt.lineWidth = 1;
    citadelArt.stroke();
    for (let angle = .13 + (row % 2) * .2; angle < Math.PI; angle += .39) {
      const jointX = x + width * Math.cos(angle);
      const jointY = y + offset + depth * Math.sin(angle);
      citadelArt.fillStyle = "#515a4c4d";
      citadelArt.fillRect(jointX, jointY - 9, 1, 9);
    }
  }
  citadelArt.fillStyle = "#5e6c6055";
  citadelArt.fillRect(x - width, base - 5, width * 2, depth + 8);
  citadelArt.restore();

  for (const [dx, dy] of [[-.43, 42], [.28, 54]]) {
    const portX = x + width * dx;
    const portY = y + dy;
    citadelArt.fillStyle = "#f4e2ba88";
    citadelArt.fillRect(portX - 3, portY, 6, 18);
    citadelArt.fillStyle = "#374b45";
    citadelArt.fillRect(portX - 1.5, portY + 2, 3, 12);
  }
  if (banner) {
    const top = y + depth + 18;
    shape(citadelArt, "#5c685c58", [[x - 7, top + 2], [x + 13, top + 1],
      [x + 13, top + 49], [x + 3, top + 44], [x - 7, top + 49]]);
    shape(citadelArt, stone.banner, [[x - 10, top], [x + 10, top],
      [x + 10, top + 47], [x, top + 42], [x - 10, top + 47]]);
    shape(citadelArt, "#77a39875", [[x - 8, top + 1], [x - 4, top + 1], [x - 5, top + 43], [x - 8, top + 45]]);
    shape(citadelArt, stone.gold, [[x, top + 11], [x + 6, top + 20], [x, top + 29], [x - 6, top + 20]]);
    citadelArt.fillStyle = "#725e41";
    citadelArt.fillRect(x - 13, top - 2, 26, 2.5);
  }
  ellipse(citadelArt, stone.shade, x, y + 7, width + 3, depth + 2);
  ellipse(citadelArt, stone.cap, x, y, width + 3, depth + 2);
  ellipse(citadelArt, "#7f8a78", x, y, width - 5, depth - 4);
  ellipse(citadelArt, "#d2c8a9", x, y + 1, width - 8, depth - 6);
  for (const offset of [-9, 0, 9]) {
    citadelArt.beginPath();
    citadelArt.moveTo(x - width * .54, y + offset);
    citadelArt.lineTo(x + width * .54, y + offset);
    citadelArt.strokeStyle = "#958b7470";
    citadelArt.stroke();
  }

  const teeth = 12;
  for (let i = 0; i < teeth; i++) {
    const angle = (i + .25) * Math.PI * 2 / teeth + Math.PI;
    const low = angle - .15;
    const high = angle + .15;
    const arcPoint = (at, r, z) => [x + Math.cos(at) * r, y + Math.sin(at) * r * isoSin / isoCos - z];
    shape(citadelArt, Math.sin(angle) > 0 ? "#9d9c87" : "#b5ae95", [
      arcPoint(low, width + 3, 0), arcPoint(high, width + 3, 0),
      arcPoint(high, width + 3, 9), arcPoint(low, width + 3, 9)
    ]);
    shape(citadelArt, "#f1e2bd", [
      arcPoint(low, width + 3, 9), arcPoint(high, width + 3, 9),
      arcPoint(high, width - 5, 9), arcPoint(low, width - 5, 9)
    ]);
  }
}

function stoneArch(g, center, spring, radius, floor) {
  g.moveTo(center - radius, floor);
  g.lineTo(center - radius, spring);
  g.arc(center, spring, radius, Math.PI, 0);
  g.lineTo(center + radius, floor);
  g.closePath();
}

function drawGateOpening(span) {
  const center = span / 2;
  const spring = -36;
  const radius = span * .34;
  citadelArt.beginPath();
  stoneArch(citadelArt, center, spring, radius + 8, 0);
  citadelArt.fillStyle = "#ead9b3";
  citadelArt.fill();
  citadelArt.beginPath();
  stoneArch(citadelArt, center, spring, radius, 0);
  citadelArt.fillStyle = "#34453d";
  citadelArt.fill();
  citadelArt.save();
  citadelArt.clip();
  citadelArt.fillStyle = "#242f2b";
  citadelArt.fillRect(center - radius, -72, radius * 1.6, 72);
  citadelArt.fillStyle = "#8e7860";
  citadelArt.fillRect(center + radius * .55, -39, radius * .4, 39);
  citadelArt.fillStyle = "#a38a64";
  citadelArt.fillRect(center + radius * .65, -37, 1.5, 37);
  citadelArt.fillRect(center + radius * .83, -36, 1.5, 36);
  citadelArt.fillStyle = "#c1aa7c";
  citadelArt.fillRect(center - radius, -4, radius * 2, 4);
  citadelArt.restore();
  citadelArt.strokeStyle = "#8e856b";
  citadelArt.lineWidth = 1;
  for (let angle = Math.PI; angle <= Math.PI * 2; angle += Math.PI / 8) {
    citadelArt.beginPath();
    citadelArt.moveTo(center + Math.cos(angle) * radius, spring + Math.sin(angle) * radius);
    citadelArt.lineTo(center + Math.cos(angle) * (radius + 8), spring + Math.sin(angle) * (radius + 8));
    citadelArt.stroke();
  }
  for (const side of [-1, 1]) {
    const x = center + side * (radius + 10);
    ellipse(citadelArt, "#c18f556b", x, -34, 7, 9);
    ellipse(citadelArt, "#ffd997", x, -35, 2.1, 4);
  }
}

function drawCitadelWall(start, end, startHeight, endHeight, gate = false) {
  const [x, y] = start;
  const dx = end[0] - x;
  const dy = end[1] - y;
  const span = Math.hypot(dx, dy);
  const thickness = gate ? 39 : 55;
  const position = (distance, offset, lift = 0) => [
    x + dx * distance / span - offset,
    y + dy * distance / span - offset * .31,
    startHeight + (endHeight - startHeight) * distance / span + lift
  ];

  citadelArt.save();
  citadelArt.transform(dx / span, dy / span, 0, 1, x, y);
  const wallFace = citadelArt.createLinearGradient(0, -Math.max(startHeight, endHeight), 0, 0);
  wallFace.addColorStop(0, stone.east);
  wallFace.addColorStop(1, stone.west);
  shape(citadelArt, wallFace, [[0, 0], [span, 0], [span, -endHeight], [0, -startHeight]]);
  citadelArt.clip();
  for (let z = Math.max(startHeight, endHeight) - 6, row = 0; z > 0; z -= 10, row++) {
    citadelArt.fillStyle = "#66706252";
    citadelArt.fillRect(0, -z, span, 1);
    for (let t = 8 + row % 2 * 9; t < span; t += 18) {
      citadelArt.fillRect(t, -z, 1, Math.min(10, z));
      citadelArt.fillStyle = "#f7e5b94c";
      citadelArt.fillRect(t + 1, -z + 1, Math.min(span - t - 1, 13), 1);
      citadelArt.fillStyle = "#66706252";
    }
  }
  citadelArt.fillStyle = "#777d69";
  citadelArt.fillRect(0, -7, span, 7);
  citadelArt.fillStyle = "#f2deb454";
  citadelArt.fillRect(0, -13, span, 2);
  shape(citadelArt, "#707a665e", [[0, -startHeight + 6], [span, -endHeight + 6],
    [span, -endHeight + 12], [0, -startHeight + 12]]);
  if (gate) drawGateOpening(span);
  citadelArt.restore();

  citadelShape(stone.cap, [position(0, 0), position(span, 0), position(span, thickness), position(0, thickness)]);
  citadelShape(stone.walk, [position(0, 5), position(span, 5),
    position(span, thickness - 4), position(0, thickness - 4)]);
  for (let t = 9; t + 9 < span - 4; t += 18) {
    citadelShape("#aba18b", [position(t, 0), position(t + 9, 0),
      position(t + 9, 0, 8), position(t, 0, 8)]);
    citadelShape(stone.cap, [position(t, 0, 8), position(t + 9, 0, 8), position(t + 9, 5, 8), position(t, 5, 8)]);
  }
}

function drawCourtyard() {
  const court = [[43, 319], [74, 304], [135, 302], [197, 336], [205, 402], [174, 456], [111, 479], [51, 464], [38, 415]];
  citadelArt.save();
  citadelArt.translate(bastionShift, 0);
  citadelArt.save();
  citadelShape("#b8b393", court);
  citadelArt.clip();
  const paving = ["#beba99", "#cec4a0", "#b6b69a", "#c5bb99", "#d1c6a6"];
  for (let v = 298, row = 0; v <= 480; v += 10, row++) {
    for (let u = 34 + (row % 2) * 8, col = 0; u < 210; u += 16, col++) {
      citadelShape(paving[(row * 7 + col * 11) % paving.length],
        [[u, v], [u + 15, v + 2], [u + 11, v + 11], [u - 4, v + 9]]);
    }
  }
  citadelArt.restore();
  citadelShape("#d7c7a0", [[173, 400], [211, 385], [264, 386], [274, 414], [203, 419]]);
  citadelArt.restore();
}

function drawBastion() {
  drawCourtyard();
  const outerWall = angle => {
    const [x, y] = bastionArc(angle);
    return [x + 48, y];
  };
  for (const [index, tower] of citadelTowers.entries()) {
    const next = citadelTowers[index + 1];
    if (!next) break;
    if (tower.banner && next.banner) {
      drawCitadelWall(outerWall(tower.angle), gateStart, 112, 104);
      drawCitadelWall(gateEnd, outerWall(next.angle), 104, 112);
      continue;
    }
    const midpoint = (tower.angle + next.angle) / 2;
    const height = (tower.height + next.height) / 2 - 14;
    drawCitadelWall(outerWall(tower.angle), outerWall(midpoint), tower.height - 14, height);
    drawCitadelWall(outerWall(midpoint), outerWall(next.angle), height, next.height - 14);
  }
  for (const tower of citadelTowers) drawCitadelTower(tower);
  drawCitadelWall(gateStart, gateEnd, 104, 104, true);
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
    const byBastion = x > bastionBounds.x - 8 && x < bastionBounds.x + bastionBounds.width + 8;
    if (roadDistance(x, y) < roadWidth / 2 + 26 || byBastion ||
        (Math.abs(x - wagon.x) < 85 && Math.abs(y - wagon.y + wagonLift - 6) < 48)) continue;
    if (!dense && noise() > .10) continue;
    scenery.push({ x, y, size: .42 + noise() * .7, shade: Math.floor(noise() * 4), stone: i % 7 === 0 });
  }
  scenery.sort((a, b) => a.y - b.y);
  for (const item of scenery) {
    if (item.stone) rock(item.x, item.y, item.size);
    else pine(item.x, item.y, item.size, item.shade);
  }
  drawWagon();
  const vignette = land.createRadialGradient(canvas.width / 2, canvas.height / 2, 200, canvas.width / 2, canvas.height / 2, 660);
  vignette.addColorStop(0, "#3c584000");
  vignette.addColorStop(1, "#3c584035");
  land.fillStyle = vignette;
  land.fillRect(0, 0, canvas.width, canvas.height);
}

paintTerrain();
drawBastion();
