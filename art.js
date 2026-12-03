"use strict";

const formations = {
  shield:  { armor: "#3c8987", light: "#a4d8d0", helm: "#bdc9c0", weapon: "shield", twoColumns: true },
  pike:    { armor: "#476ba0", light: "#afcbed", helm: "#c3d5de", weapon: "pike", twoColumns: true },
  raiders: { armor: "#386a61", light: "#acd3a4", helm: "#5c9876", weapon: "blade", ranks: 4 },
  bowmen:  { armor: "#367858", light: "#badcab", helm: "#729776", weapon: "bow", ranks: 4 },
  banner:  { armor: "#365b82", light: "#fae39a", helm: "#9fb8c3", weapon: "banner" },
  scouts:  { armor: "#3f7561", light: "#b2db9f", helm: "#a5bbb0", weapon: "pike", horse: "#9a6341" },
  raider:  { armor: "#8c4b36", light: "#e9a167", helm: "#967259", weapon: "axe", ranks: 4 },
  runner:  { armor: "#a0632e", light: "#ffd188", helm: "#bd7d40", weapon: "blade", ranks: 3 },
  heavy:   { armor: "#665368", light: "#dec0d0", helm: "#aaa1b1", weapon: "maul", ranks: 3, scale: 1.22 },
  archer:  { armor: "#885e3f", light: "#e1c186", helm: "#a77a46", weapon: "bow", ranks: 4 },
  shaman:  { armor: "#695282", light: "#bcf5a7", helm: "#b398cc", weapon: "staff", ranks: 3 },
  boss:    { armor: "#822e35", light: "#ffdb91", helm: "#ca9855", weapon: "crown", ranks: 3, scale: 1.23 },
  pavise:  { armor: "#695240", light: "#cf874e", helm: "#9f937e", weapon: "pavise", ranks: 4 },
  howler:  { armor: "#95533d", light: "#ffcc7d", helm: "#c6885b", weapon: "axe", ranks: 4, horns: true },
  drummer: { armor: "#8e343c", light: "#ffd88b", helm: "#b5906c", weapon: "drum" },
  sapper:  { armor: "#544761", light: "#cab4d1", helm: "#8b809a", weapon: "pot" },
  ram:     { armor: "#6a4e42", light: "#c99a68", helm: "#8f8580", weapon: "maul", ranks: 4 },
  cavalry: { armor: "#6d4d43", light: "#dfa985", helm: "#b19b80", weapon: "pike", horse: "#765144" },
  marshal: { armor: "#39343f", light: "#cbb68a", helm: "#797682", weapon: "pike", horse: "#4a414a", horns: true },
  marshalFoot: { armor: "#39343f", light: "#cbb68a", helm: "#797682", weapon: "crown", scale: 1.2 }
};
const towerCrossbowman = { armor: "#526f88", light: "#c6d6a6", helm: "#b1c4c7", weapon: "crossbow" };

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

function paintDonjon(g, x, y, scale = 1) {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  ellipse(g, "#344d3f5c", 9, 3, 36, 10);
  shape(g, "#74816c", [[-36, 2], [-12, 10], [37, -5], [15, -13]]);
  shape(g, "#a6ad94", [[-28, -80], [-11, -71], [-11, 5], [-28, -2]]);
  shape(g, "#d3c6a6", [[-11, -71], [28, -82], [28, -7], [-11, 5]]);
  for (const row of [-59, -46, -33, -20, -7]) {
    artLine(g, "#8d9678", .8, [-28, row], [-11, row + 7]);
    artLine(g, "#a59b80", .8, [-11, row + 7], [28, row - 4]);
  }
  shape(g, "#eee1be", [[-32, -85], [10, -98], [32, -88], [-10, -74]]);
  shape(g, "#818974", [[-23, -85], [10, -94], [23, -89], [-10, -79]]);
  for (const [bx, by] of [[-29, -88], [-19, -83], [-9, -79], [4, -83], [17, -87], [29, -91]]) {
    shape(g, "#e6d6ad", [[bx - 4, by - 7], [bx + 4, by - 9], [bx + 4, by + 1], [bx - 4, by + 3]]);
    artLine(g, "#fff0c8", 1, [bx - 4, by - 7], [bx + 4, by - 9]);
  }
  shape(g, "#485447", [[0, 0], [0, -17], [3, -22], [10, -24], [15, -20], [15, -4]]);
  artLine(g, "#c7a97e", 1, [5, -4], [5, -20]);
  artLine(g, "#525e50", 3, [-19, -51], [-19, -40]);
  artLine(g, "#525e50", 3, [18, -60], [18, -48]);
  shape(g, "#a06e35", [[1, -66], [12, -69], [12, -43], [6, -46], [1, -41]]);
  ellipse(g, "#f4ce72", 6.5, -57, 2.7, 2.6);
  g.restore();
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
  if (style.horns) {
    shape(g, "#544236", [[-5, -15], [-9, -19], [-9, -24], [-5, -20], [-2, -19]]);
    shape(g, "#e4ca9a", [[4, -16], [8, -20], [8, -24], [4, -21], [2, -19]]);
  }
  shape(g, "#282a26", [[-5.4, -10.2], [-5.8, -15.4], [-3.7, -19], [.4, -20.8], [4.5, -19], [6.3, -15.7], [6.1, -11.4], [4.5, -9.5], [1.5, -10], [-2.8, -9.7]]);
  shape(g, style.helm, [[-4.6, -14.4], [-3.1, -18.1], [.4, -19.7], [3.9, -18.2], [5.4, -15.6], [5.2, -13.6], [-4.6, -12.7]]);
  shape(g, "#29313165", [[1.6, -19.1], [3.9, -18.2], [5.4, -15.6], [5.2, -13.6], [2.2, -13.2], [3, -15.5]]);
  artLine(g, "#fff1d1b0", 1, [-3.6, -15.9], [-2.3, -18], [.8, -19]);
  if (style.weapon === "shield") {
    shape(g, "#627773", [[-4.7, -14.2], [1.2, -15], [5.6, -14.1], [5.1, -10.2], [1.5, -8.8], [-3.6, -10.1]]);
    shape(g, "#c1d1c9", [[-4.2, -14.3], [1.2, -14.8], [5.1, -13.8], [4.5, -11], [1.6, -10], [-3.7, -11.1]]);
    artLine(g, "#263530", 1.15, [-1.8, -13.4], [1.3, -13.9], [4.4, -13.4]);
    artLine(g, "#e7e6cc", .7, [1.4, -13.1], [1.6, -11]);
    ellipse(g, "#43574f", 3.1, -11.6, .55, .45);
    ellipse(g, "#43574f", 4.1, -11.9, .55, .45);
    return;
  }
  shape(g, "#d59f77", [[-2.3, -13], [4.5, -13.5], [4.6, -10.8], [2.3, -9.1], [-.8, -9.4]]);
  artLine(g, "#45362f", 1, [1.7, -12.7], [4.9, -13]);
  shape(g, style.helm, [[-4.7, -14.2], [-1.6, -14.2], [-1.3, -10], [-3.7, -10.4]]);
  artLine(g, style.helm, 1.25, [4.8, -14.5], [5.2, -11.6]);
}

function paintMail(g) {
  shape(g, "#647772", [[-4.4, -7.6], [-.5, -8.4], [4.5, -7.8], [3.9, -1.9], [-3.9, -1.7]]);
  for (let row = 0; row < 3; row++) {
    const y = -6.9 + row * 1.65;
    for (let column = 0; column < 4; column++) {
      const x = -3.2 + column * 1.8 + (row % 2) * .65;
      ellipse(g, "#344841", x, y + .2, .78, .7);
      artLine(g, "#b8c5b5", .56, [x - .58, y], [x, y - .39], [x + .55, y]);
    }
  }
}

function paintFighter(g, style, x, y, scale, step, strike) {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  paintBoot(g, -2.3, -3.5 - step * 1.8, 4.6 + step);
  paintBoot(g, 2.3, 3.6 + step * 1.8, 5.4 - step);
  const leftGrip = style.weapon === "pike" || style.weapon === "bow" || style.weapon === "crossbow"
    ? [1, -5.5] : [-6.8, -3.4 + step];
  paintArm(g, style, [-4.1, -8.3], [-6.3, -6], leftGrip);
  shape(g, "#242520", [[-5.6, -9.5], [-.5, -11.3], [5.7, -8.9], [5, -.8], [2.1, 1.4], [-4.6, .8]]);
  shape(g, style.armor, [[-4.6, -8.7], [0, -10], [4.8, -8.1], [4.1, -1.9], [-3.9, -1.4]]);
  if (style.weapon === "shield") paintMail(g);
  else artLine(g, style.light, 1.2, [-3.8, -7.3], [.3, -6.4], [3.7, -7.2]);
  artLine(g, "#513e31", 1.8, [-4.1, -1.8], [4.1, -2.1]);
  shape(g, "#bd9b60", [[-.4, -2.9], [1.5, -2.9], [1.5, -.9], [-.4, -.9]]);
  paintHelmet(g, style);
  if (style.weapon === "crown") {
    shape(g, "#483323", [[-5, -16.5], [-6.7, -24], [-2.5, -21], [.8, -25], [3.2, -21.5], [6, -24], [5.2, -17.4]]);
    shape(g, "#f2c774", [[-4.3, -17.7], [-5.3, -22.2], [-2.4, -19.9], [.7, -23.5], [3.1, -20.2], [5, -22.2], [4.5, -18.3]]);
  }
  const grip = style.weapon === "shield" ? [7, -4]
    : style.weapon === "pike" ? [7.5, -6.5]
    : style.weapon === "bow" || style.weapon === "crossbow" ? [8.4, -7.9]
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
    g.rotate(strike * (style.weapon === "pike" ? .58 : style.weapon === "bow" || style.weapon === "crossbow" ? .34 : 1));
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
    case "pavise":
      shape(g, "#46352b", [[3, -14], [9, -17], [15, -15], [15, 1], [11, 5], [4, 3]]);
      shape(g, style.light, [[5, -13.2], [9, -15.4], [13.5, -14.1], [13.5, 1], [10.5, 3.5], [5.3, 2]]);
      artLine(g, "#e9c391", 1.3, [9, -14], [9.6, 1.7]);
      break;
    case "banner":
      artLine(g, "#765238", 2, [6, 4], [10, -28]);
      shape(g, "#284868", [[10, -28], [24, -26], [20, -21], [23, -17], [9, -20]]);
      artLine(g, style.light, 1.1, [12, -23.7], [15, -21.2], [19, -24]);
      break;
    case "drum":
      ellipse(g, "#442925", 10, -3, 5.5, 4.5);
      ellipse(g, style.light, 10, -6, 5.5, 2.5);
      artLine(g, "#e5c8a4", 1.1, [6, -10], [11, -8]);
      break;
    case "pot":
      ellipse(g, "#372b39", 10, -6, 4, 5);
      artLine(g, style.light, 1.2, [8.5, -11], [11.5, -11]);
      ellipse(g, "#ab9ab49c", 12, -14, 2.9, 1.9);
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
    case "crossbow":
      artLine(g, "#3c3027", 3.4, [2, -6], [15, -10]);
      artLine(g, "#bc905a", 1.55, [2.7, -6.5], [15, -10.3]);
      artLine(g, "#d7c295", 1.7, [9.5, -14.8], [12.5, -9.8], [11.1, -4.5]);
      artLine(g, "#eae0bd", .75, [9.5, -14.8], [5, -7.5], [11.1, -4.5]);
      shape(g, "#e1e7dc", [[13.4, -11.2], [17, -11.3], [14.5, -8.8]]);
      break;
    case "staff":
      artLine(g, "#b89371", 1.7, [7.1, 2.8], [10, -18]);
      ellipse(g, "#abf28c3d", 10, -19, 6, 6);
      shape(g, style.light, [[10, -23], [13, -19], [10, -15], [7, -19]]);
      break;
  }
  g.restore();
}

function paintRider(g, style, x, y, step, strike) {
  g.save();
  g.translate(x, y);
  for (const [hip, swing] of [[-8,-1], [8,1], [-5,1], [10,-1]]) {
    const hoof = hip + step * swing * 4;
    artLine(g, "#32272a", 2.6, [hip, -7], [hip - 2 * swing, -2], [hoof, 4]);
  }
  artLine(g, "#3a2c2a", 2.9, [-12, -14], [-18, -12], [-21, -6 - step * 2]);
  ellipse(g, style.horse, -1, -11, 14, 6);
  shape(g, "#30282a", [[6,-12],[11,-21],[12,-25],[15,-22],[19,-21],[22,-17],[20,-14],[14,-16],[11,-9]]);
  shape(g, style.horse, [[8,-12],[13,-21],[18,-20],[21,-17],[19,-15],[14,-17],[11,-10]]);
  ellipse(g, "#dec8a2", 16.5, -19.4, .8, .7);
  shape(g, style.armor, [[-8,-15],[3,-16],[7,-9],[-5,-8]]);
  artLine(g, style.light, 1, [-7,-14], [-4,-9], [5,-10]);
  paintFighter(g, style, -3, -16 - Math.abs(step) * 2, .77, step * .2, strike);
  g.restore();
}

function paintFormation(g, id, x, y, scale = 1, facing = 1, motion = 0, chilled = false, strike = 0, hit = 0) {
  const style = formations[id];
  const ranks = id === "marshal" || id === "marshalFoot" ? [[-11, -9], [-7, 12], [11, 2]]
    : style.horse ? [[-11, -9], [9, 2], [-7, 12]]
    : style.twoColumns ? [[-9, -14], [9, -7], [-9, 0], [9, 7], [-9, 14]]
    : style.ranks === 4 ? [[-7, -7], [7, -6], [-8, 5], [7, 7]]
    : [[-9, -5], [9, -4], [0, 6]];
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  if (style.twoColumns) ellipse(g, "#152018ba", 0, 3, 21, 18);
  else ellipse(g, "#152018ba", 0, 7, 23, 11);
  if (chilled) ellipse(g, "#b4ecff75", 0, 5, 20, 11);
  g.scale(facing, 1);
  if (hit > 0) {
    ellipse(g, "#f4a06562", 0, 6, 21, 10);
    g.translate(-5 * hit, 0);
  }
  if (strike > 0) g.translate(strike * 3, 0);
  for (const [index, [dx, dy]] of ranks.entries()) {
    const striding = motion ? Math.sin(motion * 2.6 + index * 1.7) : 0;
    const fighter = index < 2 && (id === "boss" || id === "marshalFoot") ? formations.heavy
      : index < 2 && id === "marshal" ? formations.cavalry : id === "banner" && index < 2 ? formations.raiders : style;
    const size = id === "boss" && index === 2 ? 1.46 : fighter.scale || 1;
    const swing = strike * (1 - (index % 3) * .12);
    if (fighter.horse) paintRider(g, fighter, dx, dy, striding, swing);
    else paintFighter(g, fighter, dx + (style.twoColumns ? 0 : striding * 1.2), dy - Math.abs(striding), size, striding, swing);
  }
  if (id === "ram") {
    artLine(g, "#382923", 7, [-18, -3], [20, -5]);
    artLine(g, "#a37249", 4, [-18, -4], [18, -6]);
    shape(g, "#8f9290", [[17, -9], [24, -8], [29, -5], [24, -2], [17, -2]]);
  }
  g.restore();
}

function paintCrossbowCrew(g, aim, recoil) {
  const facing = aim !== undefined && Math.cos(aim) < 0 ? -1 : 1;
  const elevation = aim === undefined ? 0 : Math.sin(aim) * .57;
  g.save();
  g.scale(facing, 1);
  for (const [index, [x, y]] of [[-4, -13], [5, -8], [-9, -4]].entries()) {
    ellipse(g, "#26352ac4", x, y + 3, 6.4, 2.6);
    paintFighter(g, towerCrossbowman, x - recoil * (index === 1 ? 1.4 : .6), y, .83, 0,
      elevation - recoil * (index === 1 ? .48 : .24));
  }
  g.restore();
}

function paintBallista(g) {
  artLine(g, "#3c2c25", 6.5, [-17, -4], [-7, -3], [15, -11]);
  artLine(g, "#9c7050", 3.5, [-17, -5], [-7, -4], [15, -12]);
  artLine(g, "#c49368", 2.6, [-14, -15], [-12, -7], [-8, -4], [-5, -17]);
  ellipse(g, "#413c35", -13, -12, 5, 5);
  ellipse(g, "#bc9d69", -13, -12, 3, 3);
  artLine(g, "#43332c", 7.8, [-18, -12], [24, -21]);
  artLine(g, "#c49865", 4.1, [-18, -13.6], [24, -22.4]);
  artLine(g, "#504736", 1.3, [-15, -13.9], [24, -23]);
  artLine(g, "#323d39", 5.2, [3, -35], [12, -30], [16, -20], [18, -10], [15.5, 1]);
  artLine(g, "#8f9c94", 3.1, [3, -35], [12, -30], [16, -20], [18, -10], [15.5, 1]);
  artLine(g, "#d2a876", 2.2, [3, -35], [5, -34]);
  artLine(g, "#d2a876", 2.2, [16, -1], [15.5, 1]);
  artLine(g, "#efe0b2", 1.45, [3, -35], [-11, -15], [15.5, 1]);
  artLine(g, "#e2bb88", 1.55, [-13, -14.7], [25, -23.3]);
  shape(g, "#d9e4d9", [[21.4, -25.2], [29.5, -24.2], [23.5, -20.4], [24, -23.2]]);
}

function paintCatapult(g, recoil) {
  artLine(g, "#412e26", 6.2, [-18, -4], [0, 3], [17, -5]);
  artLine(g, "#b48256", 3.2, [-17, -5], [0, 1.5], [17, -6]);
  artLine(g, "#715039", 4.8, [-14, -5], [-5, -22], [8, -4]);
  artLine(g, "#d2a06a", 2.4, [-14, -6], [-5, -21], [8, -5]);
  artLine(g, "#895d41", 4.2, [-4, -2], [4, -16.5], [15, -6]);
  ellipse(g, "#382c23", -5, -20, 5, 4.6);
  ellipse(g, "#c3a56e", -5, -20, 3, 2.7);
  g.save();
  g.translate(-5, -20);
  g.rotate(-recoil * .82);
  g.translate(5, 20);
  artLine(g, "#49352a", 6.3, [-17, -9], [-5, -20], [16, -28]);
  artLine(g, "#d5a368", 3.25, [-17, -10], [-5, -21], [16, -29]);
  artLine(g, "#ead09a", 1.15, [-14, -12], [14, -29]);
  shape(g, "#593d2b", [[11, -31], [23, -33], [24, -27], [19, -23], [12, -25]]);
  artLine(g, "#c58d5b", 1.9, [12, -30.5], [23, -32]);
  if (recoil < .3) {
    shape(g, "#393d36", [[13, -31], [17, -36], [22, -36], [25, -32], [22, -28], [16, -28]]);
    shape(g, "#a0a08a", [[14, -32], [17, -35], [22, -35], [23.5, -32], [19.5, -31], [16, -31]]);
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

  const directional = id === "ballista" || id === "mortar";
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
      paintCrossbowCrew(g, aim, recoil);
      break;
    case "ballista":
      paintBallista(g);
      break;
    case "mortar":
      g.scale(-1, 1);
      paintCatapult(g, recoil);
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
