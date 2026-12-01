"use strict";

const formations = {
  shield:  { armor: "#3c8987", light: "#a4d8d0", helm: "#bdc9c0", weapon: "shield", ranks: 5 },
  pike:    { armor: "#476ba0", light: "#afcbed", helm: "#c3d5de", weapon: "pike", ranks: 5 },
  raiders: { armor: "#386a61", light: "#acd3a4", helm: "#5c9876", weapon: "blade", ranks: 4 },
  raider:  { armor: "#8c4b36", light: "#e9a167", helm: "#967259", weapon: "axe", ranks: 4 },
  runner:  { armor: "#a0632e", light: "#ffd188", helm: "#bd7d40", weapon: "blade", ranks: 3 },
  heavy:   { armor: "#665368", light: "#dec0d0", helm: "#aaa1b1", weapon: "maul", ranks: 3, scale: 1.22 },
  archer:  { armor: "#885e3f", light: "#e1c186", helm: "#a77a46", weapon: "bow", ranks: 4 },
  shaman:  { armor: "#695282", light: "#bcf5a7", helm: "#b398cc", weapon: "staff", ranks: 3 },
  boss:    { armor: "#822e35", light: "#ffdb91", helm: "#ca9855", weapon: "crown", ranks: 3, scale: 1.23 }
};

function artLine(g, color, width, ...points) {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = "round";
  g.lineJoin = "round";
  g.beginPath();
  g.moveTo(...points[0]);
  for (const point of points.slice(1)) g.lineTo(...point);
  g.stroke();
}

function paintBoot(g, hip, x, y) {
  artLine(g, "#222522", 3.8, [hip, -1], [x, y - 1]);
  artLine(g, "#696052", 1.6, [hip, .3], [x, y - 1.3]);
  shape(g, "#292725", [[x - 1.8, y - 2], [x + .7, y - 2], [x + 3.1, y], [x + 3, y + 1.3], [x - 1.8, y + 1.3]]);
  artLine(g, "#a28b6d", .9, [x - 1, y + .1], [x + 1.6, y + .1]);
}

function paintArm(g, style, shoulder, elbow, hand) {
  artLine(g, "#242520", 3.8, shoulder, elbow, hand);
  artLine(g, style.armor, 2.2, shoulder, elbow);
  artLine(g, style.helm, 1.7, elbow, hand);
  ellipse(g, "#daaa81", ...hand, 1.55, 1.45);
}

function paintHelmet(g, style) {
  shape(g, "#282a26", [[-5.4, -10.2], [-5.8, -15.4], [-3.7, -19], [.4, -20.8], [4.5, -19], [6.3, -15.7], [6.1, -11.4], [4.5, -9.5], [1.5, -10], [-2.8, -9.7]]);
  shape(g, style.helm, [[-4.6, -14.4], [-3.1, -18.1], [.4, -19.7], [3.9, -18.2], [5.4, -15.6], [5.2, -13.6], [-4.6, -12.7]]);
  shape(g, "#29313165", [[1.6, -19.1], [3.9, -18.2], [5.4, -15.6], [5.2, -13.6], [2.2, -13.2], [3, -15.5]]);
  artLine(g, "#fff1d1b0", 1, [-3.6, -15.9], [-2.3, -18], [.8, -19]);
  shape(g, "#d59f77", [[-2.3, -13], [4.5, -13.5], [4.6, -10.8], [2.3, -9.1], [-.8, -9.4]]);
  artLine(g, "#45362f", 1, [1.7, -12.7], [4.9, -13]);
  shape(g, style.helm, [[-4.7, -14.2], [-1.6, -14.2], [-1.3, -10], [-3.7, -10.4]]);
  artLine(g, style.helm, 1.25, [4.8, -14.5], [5.2, -11.6]);
}

function paintFighter(g, style, x, y, scale, step, strike) {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  paintBoot(g, -2.3, -3.5 - step * 1.8, 4.6 + step);
  paintBoot(g, 2.3, 3.6 + step * 1.8, 5.4 - step);
  const leftGrip = style.weapon === "pike" || style.weapon === "bow" ? [1, -5.5] : [-6.8, -3.4 + step];
  paintArm(g, style, [-4.1, -8.3], [-6.3, -6], leftGrip);
  shape(g, "#242520", [[-5.6, -9.5], [-.5, -11.3], [5.7, -8.9], [5, -.8], [2.1, 1.4], [-4.6, .8]]);
  shape(g, style.armor, [[-4.6, -8.7], [0, -10], [4.8, -8.1], [4.1, -1.9], [-3.9, -1.4]]);
  artLine(g, style.light, 1.2, [-3.8, -7.3], [.3, -6.4], [3.7, -7.2]);
  artLine(g, "#513e31", 1.8, [-4.1, -1.8], [4.1, -2.1]);
  shape(g, "#bd9b60", [[-.4, -2.9], [1.5, -2.9], [1.5, -.9], [-.4, -.9]]);
  paintHelmet(g, style);
  if (style.weapon === "crown") {
    shape(g, "#483323", [[-5, -16.5], [-6.7, -24], [-2.5, -21], [.8, -25], [3.2, -21.5], [6, -24], [5.2, -17.4]]);
    shape(g, "#f2c774", [[-4.3, -17.7], [-5.3, -22.2], [-2.4, -19.9], [.7, -23.5], [3.1, -20.2], [5, -22.2], [4.5, -18.3]]);
  }
  const grip = style.weapon === "shield" ? [7, -4]
    : style.weapon === "pike" ? [7.5, -6.5]
    : style.weapon === "bow" ? [8.4, -7.9]
    : [7.6, -5];
  if (style.weapon === "shield") {
    g.save();
    g.translate(-4.1, -8.3);
    g.rotate(-strike);
    g.translate(4.1, 8.3);
    paintArm(g, style, [-4.1, -8.3], [-6.3, -6], leftGrip);
    artLine(g, "#ced6cb", 1.6, [-6.8, -3.4 + step], [-10.8, -10.2 + step]);
    g.restore();
  }
  if (style.weapon !== "shield") {
    g.translate(4.1, -7.9);
    if (style.weapon === "pike") g.translate(Math.max(0, strike) * 5, 0);
    g.rotate(strike * (style.weapon === "pike" ? .58 : style.weapon === "bow" ? .34 : 1));
    g.translate(-4.1, 7.9);
  }
  paintArm(g, style, [4.1, -7.9], [5.8, -6.2], grip);

  switch (style.weapon) {
    case "shield":
      shape(g, "#202c2c", [[3, -9.5], [8.8, -11], [13, -9.5], [12.3, -2.5], [8.9, 2.1], [4.1, -1.6]]);
      shape(g, style.light, [[4, -8.7], [8.8, -9.8], [11.9, -8.8], [11.2, -2.8], [8.7, .6], [5.2, -2]]);
      shape(g, style.armor, [[5, -7.9], [8.6, -8.7], [8.7, -.3], [6, -2.7]]);
      ellipse(g, "#f1e1b1", 8.8, -5.8, 1.5, 1.5);
      break;
    case "pike":
      artLine(g, "#2d3028", 2.8, [-7, -2.3], [13, -8]);
      artLine(g, "#c8b28a", 1.25, [-7, -2.3], [13, -8]);
      shape(g, "#e4e9e5", [[12, -9.4], [18, -9.9], [13.9, -6.2]]);
      ellipse(g, "#daaa81", 7.1, -6.5, 1.5, 1.4);
      break;
    case "blade":
      shape(g, "#e7ddbd", [[7.1, -6], [12.2, -14.2], [14.3, -15.4], [13.8, -12.6], [9.2, -5.5]]);
      artLine(g, "#c79a65", 1.6, [6.4, -7.3], [9.7, -5.4]);
      break;
    case "axe":
      artLine(g, "#c79b6d", 1.8, [6.7, -1], [10.5, -15]);
      shape(g, "#d8b5a3", [[9, -16.3], [15.1, -16], [15.2, -11], [10.8, -12.5]]);
      break;
    case "maul":
    case "crown":
      artLine(g, "#ae895c", 2.4, [6.6, -1], [10, -14]);
      shape(g, style.light, [[7.1, -14.9], [11, -18], [15.5, -13.7], [11.1, -9.9]]);
      break;
    case "bow":
      artLine(g, "#dfcfac", 1, [10, -16], [1, -5.5], [10, 1]);
      g.strokeStyle = "#eeb56d";
      g.lineWidth = 1.75;
      g.beginPath();
      g.moveTo(10, -16);
      g.quadraticCurveTo(18, -8, 10, 1);
      g.stroke();
      break;
    case "staff":
      artLine(g, "#b89371", 1.7, [7.1, 2.8], [10, -18]);
      ellipse(g, "#abf28c3d", 10, -19, 6, 6);
      shape(g, style.light, [[10, -23], [13, -19], [10, -15], [7, -19]]);
      break;
  }
  g.restore();
}

function paintFormation(g, id, x, y, scale = 1, facing = 1, motion = 0, chilled = false, strike = 0, hit = 0) {
  const style = formations[id];
  const ranks = style.ranks === 5 ? [[0, -9], [-12, -6], [12, -5], [-7, 5], [7, 7]]
    : style.ranks === 4 ? [[-7, -7], [7, -6], [-8, 5], [7, 7]]
    : [[-9, -5], [9, -4], [0, 6]];
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  ellipse(g, "#152018ba", 0, 7, 23, 11);
  if (chilled) ellipse(g, "#b4ecff75", 0, 5, 20, 11);
  g.scale(facing, 1);
  if (hit > 0) {
    ellipse(g, "#f4a06562", 0, 6, 21, 10);
    g.translate(-5 * hit, 0);
  }
  if (strike > 0) g.translate(strike * 3, 0);
  for (const [index, [dx, dy]] of ranks.entries()) {
    const striding = motion ? Math.sin(motion * 2.6 + index * 1.7) : 0;
    const fighter = id === "boss" && index < 2 ? formations.heavy : style;
    const size = id === "boss" && index === 2 ? 1.46 : fighter.scale || 1;
    paintFighter(g, fighter, dx + striding * 1.2, dy - Math.abs(striding), size, striding, strike * (1 - (index % 3) * .12));
  }
  g.restore();
}

function paintTower(g, id, x, y, scale = 1, aim, recoil = 0) {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  ellipse(g, "#202521bb", 0, 8, 22, 9);
  shape(g, "#383d39", [[-16, -10], [0, -17], [16, -10], [15, 9], [0, 16], [-15, 9]]);
  shape(g, "#6c7163", [[-16, -10], [0, -17], [16, -10], [0, -2]]);
  shape(g, "#a29e87", [[-16, -10], [0, -2], [0, 2], [-16, -5]]);
  shape(g, "#7c8273", [[0, -2], [16, -10], [16, -5], [0, 2]]);
  artLine(g, "#a4a08b6b", 1, [-13, 3], [0, 9], [12, 4]);
  artLine(g, "#383a31", 3, [5, 11], [5, 5]);

  const directional = id === "crossbow" || id === "ballista" || id === "mortar";
  if (directional && aim !== undefined) {
    const facing = Math.cos(aim) < 0 ? -1 : 1;
    const elevation = Math.atan2(Math.sin(aim), Math.abs(Math.cos(aim)));
    g.translate(0, -10);
    g.scale(facing, 1);
    g.rotate(Math.max(-.65, Math.min(1, elevation + .4)));
    g.translate(-recoil * 4, 10);
  }
  switch (id) {
    case "crossbow":
    case "ballista": {
      const heavy = id === "ballista";
      const span = heavy ? 22 : 12;
      if (heavy) {
        artLine(g, "#b38150", 3.2, [-14, -4], [-10, -18], [-2, -11], [-14, -4]);
        ellipse(g, "#3a3830", -11, -12, 5, 5);
        ellipse(g, "#c4a77c", -11, -12, 2.8, 2.8);
      }
      artLine(g, "#4b3527", heavy ? 7 : 5, [-11, -6], [17, -16]);
      artLine(g, "#d4a66c", 2.2, [-10, -7], [17, -17]);
      artLine(g, heavy ? "#859b9a" : "#d3ad79", heavy ? 3.8 : 2.4, [4, -13 - span * .6], [9, -13], [10, -13 + span * .6]);
      artLine(g, "#ede3bc", .9, [4, -13 - span * .6], [-5, -8], [10, -13 + span * .6]);
      shape(g, heavy ? "#e2d7bb" : "#c3c8bb", [[14, -19], [23, -19], [17, -14]]);
      if (heavy) artLine(g, "#747d7a", 3, [-10, -3], [6, -8]);
      break;
    }
    case "mortar":
      artLine(g, "#543e2e", 4, [-12, -5], [-5, -20], [4, -8], [-12, -5]);
      artLine(g, "#c69b61", 3, [-11, -4], [9, -22]);
      shape(g, "#a3764b", [[5, -21], [12, -27], [19, -24], [14, -17]]);
      ellipse(g, "#7f8777", 12, -23, 5, 4);
      ellipse(g, "#c7bc9e", 11, -24, 2.1, 1.5);
      break;
    case "frost":
    case "rune": {
      const frost = id === "frost";
      const light = frost ? "#c8f7ff" : "#f2c3ff";
      const mid = frost ? "#69b9dc" : "#ac73d5";
      const dark = frost ? "#3a648e" : "#603b8c";
      ellipse(g, frost ? "#8be6ff38" : "#e5aaff40", 0, -17, 19, 17);
      shape(g, dark, [[-10, -15], [0, -35], [9, -24], [11, -14], [0, -5]]);
      shape(g, mid, [[-10, -15], [0, -35], [3, -18], [0, -5]]);
      shape(g, light, [[0, -33], [3, -18], [-6, -14], [-3, -24]]);
      if (frost) shape(g, "#9dddef", [[6, -11], [12, -22], [16, -13], [12, -7]]);
      else artLine(g, light, 1.5, [5, -26], [8, -21], [5, -17], [8, -21], [3, -20]);
      if (aim !== undefined) {
        const aimX = Math.cos(aim) * 14;
        const aimY = -17 + Math.sin(aim) * 9;
        ellipse(g, mid, aimX, aimY, 4 + recoil * 3, 3 + recoil * 3);
        ellipse(g, light, aimX, aimY, 2.2, 2.2);
      }
      break;
    }
    case "signal":
      artLine(g, "#b39b74", 2.5, [0, -4], [0, -36]);
      shape(g, "#aa493d", [[1, -34], [19, -30], [12, -25], [18, -21], [1, -25]]);
      artLine(g, "#f1c77d", 1, [2, -31], [10, -29], [3, -27]);
      ellipse(g, "#eb9c4744", -7, -10, 9, 8);
      shape(g, "#ffbe61", [[-10, -8], [-11, -13], [-7, -19], [-5, -13], [-4, -9], [-7, -6]]);
      break;
  }
  g.restore();
}

function paintBattleShot(g, shot) {
  const t = shot.elapsed / shot.duration;
  const [endX, endY] = shot.end();
  const dx = endX - shot.from.x;
  const dy = endY - shot.from.y;
  const height = shot.type === "stone" ? 86 : 8;
  const x = shot.from.x + dx * t;
  const y = shot.from.y + dy * t;
  const lift = Math.sin(t * Math.PI) * height;
  if (shot.type === "stone") ellipse(g, "#22251d66", x, y + 12, 8, 4);
  g.save();
  g.translate(x, y - lift);
  g.rotate(Math.atan2(dy - Math.cos(t * Math.PI) * Math.PI * height, dx));
  if (shot.type === "stone") {
    shape(g, "#34382e", [[-8, -3], [-3, -8], [5, -7], [9, -2], [6, 5], [0, 8], [-7, 3]]);
    shape(g, "#887f6a", [[-7, -3], [-3, -7], [5, -6], [6, -2], [0, 2], [-5, 1]]);
  } else if (shot.type === "arrow") {
    artLine(g, "#4d3625", 3.2, [-18, 0], [5, 0]);
    artLine(g, "#e9c88b", 1.4, [-18, 0], [5, 0]);
    shape(g, shot.color, [[-2, -3.1], [7, 0], [-2, 3.1], [0, 0]]);
    shape(g, "#eee8d3", [[-18, 0], [-20, -3], [-14, -2], [-12, 0], [-14, 2], [-20, 3]]);
  } else {
    ellipse(g, shot.color + "55", 0, 0, 12, 8);
    shape(g, shot.color, [[-10, 0], [-3, -3.6], [5, -4], [9, 0], [5, 4], [-3, 3.6]]);
    ellipse(g, "#fdf3d6", 4, 0, 2.6, 2);
  }
  g.restore();
}
