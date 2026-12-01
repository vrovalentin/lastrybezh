"use strict";

const units = {
  shield: { kind: "squad", name: "Щитоносцы", icon: "⛨", price: 65, hp: 750, refill: 32, damage: 16, cooldown: .72, detail: "Держат рубеж и прикрывают соседей от стрел" },
  pike: { kind: "squad", name: "Копейщики", icon: "⚔", price: 55, hp: 498, refill: 24, damage: 24, cooldown: .76, detail: "Останавливают разгон бегунов" },
  raiders: { kind: "squad", name: "Налётчики", icon: "⚑", price: 70, hp: 474, refill: 30, damage: 17, cooldown: .6, detail: "Вылазка к шаманам и стрелкам по приказу" },
  crossbow: { kind: "tower", name: "Арбалет", icon: "➶", price: 50, damage: 26, cooldown: .63, detail: "Добивает самых раненых", color: "#f8d28e" },
  ballista: { kind: "tower", name: "Баллиста", icon: "⌖", price: 70, damage: 36, cooldown: 1.02, detail: "Пробивает до трёх врагов в ряд", color: "#ffdc98" },
  mortar: { kind: "tower", name: "Катапульта", icon: "✹", price: 80, damage: 27, cooldown: 1.42, detail: "Бьёт по скоплению врагов", color: "#ffb777" },
  frost: { kind: "tower", name: "Морозная башня", icon: "❄", price: 60, damage: 8, cooldown: .78, detail: "Замедляет и сбивает разгон", color: "#b5e6ff" },
  rune: { kind: "tower", name: "Рунная башня", icon: "✦", price: 65, damage: 17, cooldown: .86, detail: "Снимает броню на 5 секунд", color: "#e4a4ed" },
  signal: { kind: "tower", name: "Сигнальная башня", icon: "⚑", price: 55, detail: "Ускоряет вылазки и восстановление у ворот" }
};

const enemies = {
  raider: { name: "Налётчики", hp: 138, speed: 73, damage: 7, wallDamage: 12 },
  runner: { name: "Бегуны", hp: 117, speed: 83, damage: 9, wallDamage: 12 },
  heavy: { name: "Громилы", hp: 498, speed: 56, damage: 26, wallDamage: 24, armor: .30 },
  archer: { name: "Стрелки", hp: 153, speed: 74, damage: 16, wallDamage: 12, range: 67 },
  shaman: { name: "Шаманы", hp: 210, speed: 64, damage: 7, wallDamage: 12, heal: 24 },
  boss: { name: "Вожак", hp: 1710, speed: 50, damage: 42, wallDamage: 60, armor: .28 }
};

const waves = [
  { title: "Разведка", groups: [["raider", 8, .82]] },
  { title: "Быстрый налёт", groups: [["runner", 5, .62], ["raider", 3, .55], ["archer", 3, .63]] },
  { title: "Громилы и шаманы", groups: [["heavy", 2, .5], ["shaman", 1, .5], ["raider", 5, .57], ["heavy", 2, .5], ["shaman", 1, .65]] },
  { title: "Штурм перевала", groups: [["runner", 6, .45], ["heavy", 3, .55], ["archer", 3, .48], ["shaman", 2, .52], ["raider", 4, .5]] },
  { title: "Последний штурм", groups: [["heavy", 3, .55], ["boss", 1, .5], ["shaman", 2, .53], ["archer", 4, .44], ["runner", 6, .40], ["heavy", 2, .55]] }
];

const ui = Object.fromEntries([
  "gold", "cargo", "health", "wave", "map", "catalog", "hint", "slots", "launch", "speed", "pause", "reset",
  "order-title", "order-text", "overlay", "overlay-title", "overlay-text", "overlay-actions",
  "command-title", "command-text", "retreat", "raid", "repair", "show-squads", "show-towers",
  "show-art", "art-gallery", "gallery-content"
].map(id => [id, document.getElementById(id)]));
const slots = [];
const catalogButtons = new Map();
const income = 60;
const bastionHp = 1000;
const gateUpgradeHp = 150;
const gateRepairHp = 350;
const loadTime = 4;
const loadValue = 10;
const battlefieldArtScale = 2;
const moraleLimit = 20;
const attackTempo = 1.18;
const swingDuration = .32 * attackTempo;
const meleeWindup = .13 * attackTempo;
const recoilDuration = .22 * attackTempo;
const siegeInterval = 2.05 * attackTempo;
let state;

function reset() {
  state = {
    gold: 180, health: bastionHp, maxHealth: bastionHp, wave: 0, phase: "ready", speed: 1, paused: false,
    selected: null, orderSlot: null, category: "squad", enemies: [], effects: [], shots: [], blows: [], queue: [], time: 0,
    wagonTime: 0, wagonGuard: null, banked: 0, totalBanked: 0, lostCargo: 0, battleOver: false,
    towerPower: 1, squadPower: 1, uiClock: 0, message: ""
  };
  for (const slot of slots) {
    slot.unit = null;
    slot.incoming = null;
  }
  closeOverlay();
  refresh();
}

function squadSlots() {
  return slots.filter(slot => slot.line);
}

function wagonCargo() {
  return squadSlots().reduce((sum, slot) => sum + (slot.unit?.cargo || 0), 0);
}

function signalCount() {
  return slots.filter(slot => slot.unit?.id === "signal").length;
}

function statusLine(unit) {
  if (unit.hp <= 0) return "Отряд разбит";
  if (unit.routed && unit.moving) return "Бежит к цитадели";
  if (unit.sheltered) return "Во дворе · приходит в себя";
  if (unit.moving) return "Отходит";
  if (unit.sortie) return "На вылазке";
  if (unit.recovery > 0) return "Восстанавливается · " + Math.ceil(unit.recovery) + " с";
  return "Держит рубеж";
}

function retreatTarget(slot) {
  return squadSlots().find(next => next.line.index > slot.line.index && !next.unit && !next.incoming);
}

function canOrder(unit) {
  return unit?.hp > 0 && !unit.routed && !unit.moving && !unit.sortie && !unit.sheltered;
}

function sortieTarget(slot) {
  return state.enemies
    .filter(enemy => enemy.hp > 0 && !enemy.routed && enemy.progress >= slot.line.progress - 240 && enemy.progress <= slot.line.progress + 16)
    .reduce((best, enemy) => {
      const rank = target => target.id === "shaman" ? 2 : target.id === "archer" ? 1 : 0;
      if (!best || rank(enemy) > rank(best) || (rank(enemy) === rank(best) && enemy.progress < best.progress)) return enemy;
      return best;
    }, null);
}

function resupplyPrice(unit) {
  return Math.ceil(unit.spec.refill * (1 - unit.hp / unit.spec.hp));
}

function upgradePrice(unit) {
  return Math.ceil(unit.spec.price * (.6 + (unit.level - 1) * .25));
}

function refreshOrders() {
  const slot = state.orderSlot;
  const unit = slot?.unit;
  for (const id of ["retreat", "raid", "repair"]) ui[id].hidden = true;
  ui["command-title"].textContent = unit ? unit.spec.name + (slot.line ? "" : " · ур. " + unit.level) : "Приказы";
  if (!unit) {
    ui["command-text"].textContent = state.phase === "active"
      ? "Выбери отряд на карте. Отход у обоза спасает груз, вылазка достаёт задний ряд."
      : "Выбери отряд на карте, чтобы пополнить его или переставить на свободный пост.";
    return;
  }
  if (!slot.line) {
    ui["command-text"].textContent = unit.spec.detail;
    if (state.phase !== "ready" || unit.level === 3 || unit.id === "signal") return;
    const price = upgradePrice(unit);
    ui.repair.hidden = false;
    ui.repair.textContent = "Улучшить · " + price + " ●";
    ui.repair.disabled = state.gold < price;
    return;
  }
  ui["command-text"].textContent = (unit.sheltered ? "Цитадель" : slot.line.name) + " · " + Math.ceil(unit.hp) + "/" + unit.spec.hp +
    " HP · Мораль " + Math.floor(unit.morale) + "% · " + statusLine(unit) + (unit.cargo ? " · Груз " + unit.cargo + " ●" : "");
  if (state.phase === "ready" && unit.hp < unit.spec.hp) {
    const price = resupplyPrice(unit);
    ui.repair.hidden = false;
    ui.repair.textContent = "Пополнить · " + price + " ●";
    ui.repair.disabled = state.gold < price;
  }
  if (state.phase !== "active") return;
  ui.retreat.hidden = false;
  const next = retreatTarget(slot);
  ui.retreat.textContent = next ? "Отход · " + next.line.name : "Укрыться за стенами";
  ui.retreat.disabled = !canOrder(unit);
  if (unit.id === "raiders") {
    ui.raid.hidden = false;
    ui.raid.textContent = unit.raidCooldown > 0 ? "Вылазка · " + Math.ceil(unit.raidCooldown) + " с" : "Вылазка";
    ui.raid.disabled = !canOrder(unit) || unit.recovery > 0 || unit.raidCooldown > 0 || !sortieTarget(slot);
  }
}

function refresh() {
  const active = state.phase === "active";
  const ready = state.phase === "ready";
  const locked = !active && !ready;
  ui.gold.textContent = state.gold;
  ui.cargo.textContent = wagonCargo();
  ui.health.textContent = state.health + " / " + state.maxHealth;
  ui.wave.textContent = (state.wave + 1) + " / " + waves.length;
  ui.speed.textContent = "×" + state.speed;
  ui.pause.textContent = state.paused ? "▶" : "Ⅱ";
  ui.pause.setAttribute("aria-label", state.paused ? "Продолжить" : "Пауза");
  ui.pause.disabled = !active;
  ui.launch.disabled = !(ready || (active && state.battleOver && !squadSlots().some(slot => slot.unit?.moving)));
  ui.launch.textContent = ready ? "Начать волну " + (state.wave + 1)
    : state.battleOver && active ? "Завершить волну" : { active: "Идёт бой", upgrade: "Выберите усиление", won: "Перевал удержан", lost: "Бастион пал" }[state.phase];
  const wave = waves[state.wave];
  ui["order-title"].textContent = state.battleOver && active ? "Эвакуация обоза" : wave.title;
  const counts = new Map();
  for (const [id, count] of wave.groups) counts.set(id, (counts.get(id) || 0) + count);
  const preview = Array.from(counts, ([id, count]) => enemies[id].name + " ×" + count).join(" · ");
  const remaining = state.enemies.filter(enemy => enemy.hp > 0 && !enemy.routed).length + state.queue.length;
  const besieging = state.enemies.filter(enemy => enemy.hp > 0 && enemy.sieging && !enemy.routed).length;
  const loading = state.wagonGuard ? " · Погрузка " + Math.ceil(loadTime - state.wagonTime) + " с" : "";
  ui["order-text"].textContent = state.battleOver && active ? "Бой окончен. Отведи отряд с грузом или заверши волну."
    : active ? "Врагов осталось " + remaining + (besieging ? " · У стены " + besieging : "") + " · Спасено " + state.banked + " ●" + loading : preview;
  const chosen = units[state.selected];
  const hint = state.message || (chosen
    ? chosen.name + " · выбери свободное место " + (chosen.kind === "tower" ? "в бастионе." : "на дороге.")
    : "Обоз даёт 10 золота за 4 секунды. Отведи отряд на следующий рубеж, чтобы доставить груз.");
  if (ui.hint.textContent !== hint) ui.hint.textContent = hint;
  for (const [id, button] of catalogButtons) {
    const spec = units[id];
    button.hidden = spec.kind !== state.category;
    button.disabled = locked;
    button.setAttribute("aria-pressed", state.selected === id);
    button.querySelector(".price").classList.toggle("expensive", state.gold < spec.price);
  }
  ui["show-squads"].setAttribute("aria-pressed", state.category === "squad");
  ui["show-towers"].setAttribute("aria-pressed", state.category === "tower");
  for (const slot of slots) {
    const unit = slot.unit;
    const dead = Boolean(slot.line && unit && unit.hp === 0);
    const mismatch = Boolean(!unit && chosen && (slot.line ? "squad" : "tower") !== chosen.kind);
    const canMove = ready && state.orderSlot?.line && state.orderSlot.unit?.hp > 0 && slot.line && !unit;
    const build = !unit && !mismatch && chosen && state.gold >= chosen.price;
    slot.button.disabled = locked || mismatch || Boolean(slot.incoming);
    slot.button.setAttribute("aria-pressed", state.orderSlot === slot);
    slot.button.classList.toggle("mismatch", mismatch);
    slot.button.classList.toggle("active", state.orderSlot === slot);
    slot.button.classList.toggle("ready", Boolean((ready && build) || canMove));
    slot.button.classList.toggle("defeated", dead);
    slot.button.classList.toggle("routed", Boolean(unit?.routed));
    slot.button.classList.toggle("sheltered", Boolean(unit?.sheltered));
    slot.button.classList.toggle("traveling", Boolean(unit?.moving || unit?.sortie || slot.incoming));
    slot.button.classList.toggle("illustrated", Boolean(unit && !dead && !unit.moving && !unit.sortie));
    if (slot.line) {
      const [x, y] = unit?.sheltered ? slot.courtyard : [slot.x, slot.y];
      slot.button.style.left = x / canvas.width * 100 + "%";
      slot.button.style.top = y / canvas.height * 100 + "%";
    }
    slot.button.dataset.cargo = unit?.cargo ? "+" + unit.cargo : "";
    const icon = slot.button.firstElementChild;
    icon.textContent = dead ? "✕" : unit?.sheltered ? "⌂" : unit?.moving ? "‹" : unit?.sortie ? "↗" : unit?.spec.icon || (slot.incoming ? "·" : "+");
    const bar = slot.button.lastElementChild;
    bar.hidden = !slot.line || !unit;
    bar.style.setProperty("--hp", (slot.line && unit ? unit.hp / unit.spec.hp * 100 : 0) + "%");
    if (slot.line && unit) bar.style.setProperty("--morale", unit.morale + "%");
    const label = unit?.sheltered ? "Двор" : slot.line ? slot.line.name + " · пост " + slot.number : "Слот башни " + slot.number;
    const title = unit ? label + " · " + unit.spec.name : label;
    slot.button.title = title;
    slot.button.setAttribute("aria-label", title);
  }
  refreshOrders();
}

function clickSlot(slot) {
  state.message = "";
  if (slot.unit) {
    state.selected = null;
    state.orderSlot = state.orderSlot === slot ? null : slot;
  } else if (state.phase === "ready") {
    const from = state.orderSlot;
    if (slot.line && from?.line && from.unit?.hp > 0) {
      slot.unit = from.unit;
      slot.unit.sheltered = false;
      from.unit = null;
      state.orderSlot = slot;
    } else if (state.selected) {
      const id = state.selected;
      const spec = units[id];
      if ((slot.line ? "squad" : "tower") !== spec.kind) return;
      if (state.gold >= spec.price) {
        state.gold -= spec.price;
        slot.unit = { id, spec, level: 1, hp: spec.hp, morale: 100, cooldown: 0, recovery: 0, raidCooldown: 0, cargo: 0 };
        state.selected = null;
        state.orderSlot = slot;
      } else state.message = "Не хватает золота.";
    } else state.message = "Выбери отряд или башню в гарнизоне.";
  } else state.message = "Нанять бойцов и построить башни можно между волнами.";
  refresh();
}

function clickRepair() {
  const slot = state.orderSlot;
  const unit = slot?.unit;
  if (state.phase !== "ready" || !unit) return;
  const cost = slot.line ? resupplyPrice(unit) : upgradePrice(unit);
  if (!cost || state.gold < cost || (!slot.line && (unit.level >= 3 || unit.id === "signal"))) return;
  state.gold -= cost;
  if (slot.line) unit.hp = unit.spec.hp;
  else unit.level++;
  refresh();
}

function startRetreat() {
  const slot = state.orderSlot;
  const unit = slot?.unit;
  if (state.phase !== "active" || !slot?.line || !canOrder(unit)) return;
  const target = retreatTarget(slot);
  unit.moving = { target, progress: slot.line.progress, end: target?.line.progress ?? routeLength };
  if (target) target.incoming = unit;
  state.message = "";
  refresh();
}

function startSortie() {
  const slot = state.orderSlot;
  const unit = slot?.unit;
  if (state.phase !== "active" || unit?.id !== "raiders" || !canOrder(unit) || unit.recovery > 0 || unit.raidCooldown > 0) return;
  const target = sortieTarget(slot);
  if (!target) return;
  unit.sortie = { progress: slot.line.progress, target, returning: false };
  unit.raidCooldown = 10;
  refresh();
}

function makeCard(spec, price, portrait) {
  const button = document.createElement("button");
  button.className = "card";
  const icon = portrait || document.createElement("span");
  icon.className = "card-icon";
  icon.setAttribute("aria-hidden", "true");
  if (!portrait) icon.textContent = spec.icon;
  const title = document.createElement("strong");
  title.textContent = spec.name;
  const detail = document.createElement("small");
  detail.textContent = spec.detail;
  button.append(icon, title);
  if (price !== undefined) {
    const cost = document.createElement("span");
    cost.className = "price";
    cost.textContent = price + " ●";
    cost.setAttribute("aria-label", price + " золота");
    button.append(cost);
  }
  button.append(detail);
  return button;
}

function makeUpgradeCard(upgrade) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "upgrade-card" + (upgrade.red ? " red-suit" : "");
  const corner = document.createElement("span");
  corner.className = "upgrade-corner";
  corner.textContent = "A\n" + upgrade.suit;
  corner.setAttribute("aria-hidden", "true");
  const opposite = document.createElement("span");
  opposite.className = "upgrade-corner opposite";
  opposite.textContent = corner.textContent;
  opposite.setAttribute("aria-hidden", "true");
  const icon = document.createElement("span");
  icon.className = "upgrade-icon";
  icon.textContent = upgrade.icon;
  icon.setAttribute("aria-hidden", "true");
  const title = document.createElement("strong");
  title.textContent = upgrade.name;
  const detail = document.createElement("small");
  detail.textContent = upgrade.detail;
  button.append(corner, icon, title, detail, opposite);
  return button;
}

const upgrades = [
  { name: "Плотный залп", suit: "♠", icon: "➶", detail: "Урон всех башен +20%", apply: () => { state.towerPower += .20; } },
  { name: "Смена караула", suit: "♥", red: true, icon: "⚔", detail: "Урон отрядов +20%. Выжившие восстанавливают 25% здоровья", apply: () => {
    state.squadPower += .20;
    for (const slot of squadSlots()) {
      const unit = slot.unit;
      if (unit?.hp > 0) unit.hp = Math.min(unit.spec.hp, unit.hp + unit.spec.hp * .25);
    }
  } },
  { name: "Укрепление ворот", suit: "♦", red: true, icon: "♜", detail: "Макс. HP бастиона +" + gateUpgradeHp + ". Восстанавливает " + gateRepairHp + " HP", apply: () => {
    state.maxHealth += gateUpgradeHp;
    state.health = Math.min(state.maxHealth, state.health + gateRepairHp);
  } }
];

function closeOverlay() {
  ui.overlay.hidden = true;
  ui.slots.inert = false;
}

function showOverlay(title, detail, actions) {
  ui.overlay.classList.toggle("reward-pick", state.phase === "upgrade");
  ui["overlay-title"].textContent = title;
  ui["overlay-text"].textContent = detail;
  ui["overlay-actions"].replaceChildren(...actions);
  ui.slots.inert = true;
  ui.overlay.hidden = false;
  actions[0].focus();
}

function finishWave() {
  const won = state.health > 0;
  state.lostCargo += wagonCargo();
  for (const slot of squadSlots()) {
    if (!slot.unit) continue;
    Object.assign(slot.unit, { cargo: 0, moving: null, sortie: null, routed: false, recovery: 0, raidCooldown: 0, combatFor: 0 });
  }
  for (const slot of slots) slot.incoming = null;
  state.gold += won ? income : 0;
  state.paused = false;
  state.shots = [];
  state.blows = [];
  state.message = "";
  const summary = (won ? "Доход бастиона +" + income + " ●. " : "") + "Обоз +" + state.banked + " ●." +
    (state.lostCargo ? " Потеряно " + state.lostCargo + " ●." : "");
  if (!won || state.wave === waves.length - 1) {
    state.phase = won ? "won" : "lost";
    const restart = document.createElement("button");
    restart.className = "primary";
    restart.textContent = "Новый забег";
    restart.addEventListener("click", reset);
    refresh();
    showOverlay(won ? "Перевал удержан" : "Бастион пал", summary + " Спасено за забег " + state.totalBanked + " ●.", [restart]);
    return;
  }
  state.phase = "upgrade";
  const actions = upgrades.map(upgrade => {
    const button = makeUpgradeCard(upgrade);
    button.addEventListener("click", () => {
      if (state.phase !== "upgrade") return;
      upgrade.apply();
      state.wave++;
      state.phase = "ready";
      closeOverlay();
      refresh();
      ui.launch.focus();
    });
    return button;
  });
  refresh();
  showOverlay("Волна отбита", summary, actions);
}

function launch() {
  if (state.phase === "active" && state.battleOver) {
    if (!squadSlots().some(slot => slot.unit?.moving)) finishWave();
    return;
  }
  if (state.phase !== "ready") return;
  Object.assign(state, { phase: "active", time: 0, wagonTime: 0, wagonGuard: null, banked: 0, lostCargo: 0, battleOver: false, message: "", selected: null });
  let spawnAt = .4;
  for (const [id, count, interval] of waves[state.wave].groups) {
    for (let index = 0; index < count; index++) {
      state.queue.push({ id, spawnAt });
      spawnAt += interval;
    }
  }
  for (const slot of slots) {
    if (!slot.unit) continue;
    slot.unit.cooldown = 0;
    slot.unit.sheltered = false;
  }
  refresh();
}

function drawEffect(from, to, color, time) {
  state.effects.push({ from: [from.x, from.y], to: [to.x, to.y], color, time });
}

function showHit(x, y, color, burst = 0) {
  state.effects.push({ to: [x, y], color, time: burst ? .38 : .24, burst });
}

function contact(unit) {
  unit.combatFor = 1.5;
}

function lowerMoraleAtLowHealth(unit) {
  if (unit.hp >= unit.spec.hp / 3) {
    unit.panicChecked = false;
  } else if (!unit.panicChecked) {
    unit.panicChecked = true;
    if (Math.random() < .5) unit.morale = Math.min(unit.morale, 10);
  }
}

function hurtEnemy(enemy, amount, ignoreArmor = false) {
  const armor = ignoreArmor || enemy.broken > 0 ? 0 : enemy.spec.armor || 0;
  enemy.hp -= amount * (1 - armor);
  contact(enemy);
  enemy.hit = .2;
  if (enemy.hp > 0) lowerMoraleAtLowHealth(enemy);
}

function hurtSquad(unit, amount) {
  unit.hp = Math.max(0, unit.hp - amount);
  contact(unit);
  unit.hit = .2;
  if (unit.hp > 0) {
    lowerMoraleAtLowHealth(unit);
  } else if (unit.cargo) {
    state.lostCargo += unit.cargo;
    state.message = "Отряд разбит. Потеряно " + unit.cargo + " золота обоза.";
    unit.cargo = 0;
  }
}

function animateUnit(unit, dt) {
  const fighting = unit.combatFor > 0;
  unit.combatFor = Math.max(0, (unit.combatFor || 0) - dt);
  unit.swing = Math.max(0, (unit.swing || 0) - dt);
  unit.hit = Math.max(0, (unit.hit || 0) - dt);
  if (unit.hp <= 0) return false;
  lowerMoraleAtLowHealth(unit);
  unit.morale = Math.min(100, Math.max(0, unit.morale + (fighting ? -5 : 3) * dt));
  return !unit.routed && !unit.sheltered && unit.morale < moraleLimit;
}

function routSquad(slot) {
  const unit = slot.unit;
  const progress = unit.moving?.progress ?? unit.sortie?.progress ?? slot.line.progress;
  if (unit.moving?.target) unit.moving.target.incoming = null;
  unit.routed = true;
  unit.sortie = null;
  unit.moving = { target: null, progress, end: routeLength };
  state.message = unit.spec.name + " потеряли мораль и бегут к цитадели.";
}

function scheduleStrike(unit, impact) {
  unit.swing = swingDuration;
  state.blows.push({ remaining: meleeWindup, impact });
}

function fireShot(from, end, type, color, impact, hostile = false) {
  const [x, y] = end();
  const distance = Math.hypot(x - from.x, y - from.y);
  const duration = (type === "stone" ? .66 : Math.max(.16, Math.min(.39, distance / 800))) * attackTempo;
  state.shots.push({ from, end, type, color, impact, hostile, duration, elapsed: 0 });
}

function updateImpacts(dt) {
  state.shots = state.shots.filter(shot => {
    shot.elapsed += dt;
    if (shot.elapsed < shot.duration) return true;
    shot.impact(...shot.end());
    return false;
  });
  state.blows = state.blows.filter(blow => {
    blow.remaining -= dt;
    if (blow.remaining > 0) return true;
    blow.impact();
    return false;
  });
}

function settleRetreat(slot, unit) {
  const target = unit.moving.target;
  state.gold += unit.cargo;
  state.banked += unit.cargo;
  state.totalBanked += unit.cargo;
  if (unit.cargo) state.message = "Груз доставлен · +" + unit.cargo + " золота.";
  unit.cargo = 0;
  unit.moving = null;
  if (target) {
    target.incoming = null;
    target.unit = unit;
    slot.unit = null;
    if (state.orderSlot === slot) state.orderSlot = target;
    unit.recovery = target.line.index === 2 ? 2.6 / (1 + .45 * signalCount()) : 2.6;
  } else {
    unit.sheltered = true;
    unit.combatFor = 0;
    unit.swing = 0;
  }
  refresh();
}

function updateSquad(slot, dt, signal) {
  const unit = slot.unit;
  unit.raidCooldown -= dt * (1 + .35 * signal);
  unit.recovery -= dt;
  if (unit.moving) {
    unit.moving.progress += 185 * dt;
    if (unit.moving.progress >= unit.moving.end) settleRetreat(slot, unit);
    return;
  }
  if (unit.sortie) {
    const sortie = unit.sortie;
    if (!sortie.returning) {
      sortie.progress -= 235 * dt;
      const target = sortie.target;
      if (target.hp <= 0 || target.progress + 15 >= sortie.progress) {
        if (target.hp > 0) {
          unit.swing = swingDuration;
          contact(unit);
          hurtEnemy(target, 78 * state.squadPower, true);
          showHit(target.x, target.y - 16, "#f5d29a");
        }
        sortie.returning = true;
      }
    } else {
      sortie.progress += 235 * dt;
      if (sortie.progress >= slot.line.progress) {
        unit.sortie = null;
        unit.recovery = .65;
      }
    }
    return;
  }
  if (unit.sheltered || unit.recovery > 0) return;
  unit.cooldown -= dt;
  if (unit.cooldown > 0) return;
  const target = state.enemies.find(enemy => enemy.hp > 0 && !enemy.routed && Math.abs(enemy.progress - slot.line.progress) <= 34);
  if (!target) return;
  contact(unit);
  contact(target);
  scheduleStrike(unit, () => {
    if (slot.unit !== unit || !canOrder(unit) || target.hp <= 0 || target.routed ||
        Math.abs(target.progress - slot.line.progress) > 34) return;
    hurtEnemy(target, unit.spec.damage * state.squadPower);
    showHit(target.x, target.y - 14, "#f3e8ba");
  });
  unit.cooldown = unit.spec.cooldown * attackTempo;
}

function updateTower(slot, dt) {
  const unit = slot.unit;
  if (!unit.spec.damage) return;
  unit.cooldown -= dt;
  if (unit.cooldown > 0) return;
  const targets = state.enemies
    .filter(enemy => enemy.hp > 0 && !enemy.routed && enemy.progress >= coverStart)
    .sort((a, b) => b.progress - a.progress);
  if (!targets.length) return;
  let target = targets[0];
  const power = unit.spec.damage * state.towerPower * (1 + (unit.level - 1) * .35);
  let victims = [target];
  switch (unit.id) {
    case "crossbow":
      target = targets.reduce((weakest, enemy) => enemy.hp < weakest.hp ? enemy : weakest);
      victims = [target];
      break;
    case "ballista":
      victims = targets.filter(enemy => target.progress - enemy.progress <= 88).slice(0, 3);
      break;
    case "mortar":
      victims = targets.filter(enemy => target.progress - enemy.progress <= 48);
      break;
    case "rune":
      target = targets.find(enemy => enemy.spec.armor && enemy.broken <= 0) || target;
      victims = [target];
      break;
  }
  const type = unit.id === "mortar" ? "stone" : unit.id === "rune" || unit.id === "frost" ? "bolt" : "arrow";
  const origin = { x: slot.x, y: slot.y - 22 };
  unit.aim = Math.atan2(target.y - 14 - origin.y, target.x - origin.x);
  unit.recoil = recoilDuration;
  unit.cooldown = unit.spec.cooldown * attackTempo;
  const endpoint = unit.id === "ballista" ? victims.at(-1) : target;
  const muzzle = { x: origin.x + Math.cos(unit.aim) * 18, y: origin.y + Math.sin(unit.aim) * 18 };
  fireShot(muzzle, () => [endpoint.x, endpoint.y - 14], type, unit.spec.color, (x, y) => {
    const impactVictims = type === "stone" ? [target, ...state.enemies.filter(enemy =>
      enemy !== target && enemy.progress >= coverStart && enemy.progress <= target.progress &&
      target.progress - enemy.progress <= 48)] : victims;
    for (const [index, victim] of impactVictims.entries()) {
      if (victim.hp <= 0 || (victim.routed && victim.progress <= 0)) continue;
      if (unit.id === "frost") {
        victim.slowed = 1.7;
        victim.charge = 0;
      } else if (unit.id === "rune") victim.broken = 5;
      hurtEnemy(victim, power * (index === 0 ? 1 : .72));
    }
    showHit(x, y, unit.spec.color, type === "stone" ? 32 : 0);
  });
}

function updateWagon(dt, defenders) {
  if (state.battleOver) return;
  const guard = defenders.find(slot => slot.line.index === 0 && canOrder(slot.unit))?.unit;
  if (state.wagonGuard !== guard) {
    state.wagonGuard = guard;
    state.wagonTime = 0;
  }
  if (!guard) return;
  state.wagonTime += dt;
  if (state.wagonTime >= loadTime) {
    state.wagonTime -= loadTime;
    guard.cargo += loadValue;
  }
}

function healAlly(shaman, dt) {
  shaman.healCooldown -= dt;
  if (shaman.healCooldown > 0) return;
  let target;
  for (const enemy of state.enemies) {
    if (enemy === shaman || enemy.hp <= 0 || enemy.routed || enemy.hp >= enemy.spec.hp || Math.abs(enemy.progress - shaman.progress) > 104) continue;
    if (!target || enemy.hp / enemy.spec.hp < target.hp / target.spec.hp) target = enemy;
  }
  if (!target) return;
  target.hp = Math.min(target.spec.hp, target.hp + shaman.spec.heal);
  shaman.healCooldown = 1.4;
  drawEffect(shaman, target, "#abef9c", .33);
}

function positionEnemy(enemy) {
  const [x, y] = routePosition(enemy.progress);
  const nearWall = 1 - Math.min(1, (routeLength - enemy.progress) / segments.at(-1).length);
  enemy.x = x + (enemy.lane - 1) * 11 + nearWall * 34;
  const laneSpacing = 37 - nearWall * 14;
  enemy.y = y + (enemy.lane - 1) * laneSpacing;
}

function enemyAttack(enemy, defending, screened) {
  const unit = defending.unit;
  const amount = enemy.spec.damage * (screened ? .4 : 1);
  const apply = (x, y) => {
    if (unit.hp <= 0 || unit.sheltered) return;
    hurtSquad(unit, amount);
    showHit(x, y, "#ffbf8f");
  };
  enemy.cooldown = .91 * attackTempo;
  if (enemy.spec.range) {
    enemy.swing = swingDuration;
    fireShot({ x: enemy.x, y: enemy.y - 18 }, () => {
      if (unit.moving) return routePosition(unit.moving.progress);
      const current = slots.find(slot => slot.unit === unit) || defending;
      return [current.x, current.y - 12];
    }, "arrow", "#afd5ee", apply, true);
  } else {
    scheduleStrike(enemy, () => {
      if (enemy.hp <= 0 || enemy.routed || defending.unit !== unit || !canOrder(unit)) return;
      apply(defending.x, defending.y - 12);
    });
  }
}

function attackWall(enemy) {
  contact(enemy);
  if (enemy.cooldown > 0) return;
  enemy.cooldown = siegeInterval;
  scheduleStrike(enemy, () => {
    if (enemy.hp <= 0 || enemy.routed) return;
    state.health = Math.max(0, state.health - enemy.spec.wallDamage);
    const [x, y] = route.at(-1);
    showHit(x + 15, y - 18 + (enemy.lane - 1) * 13, "#e4bc88", 24);
  });
}

function updateEnemies(dt, defenders) {
  const head = [-Infinity, -Infinity, -Infinity];
  for (const enemy of state.enemies) {
    if (enemy.hp <= 0) continue;
    const { spec } = enemy;
    if (animateUnit(enemy, dt)) {
      enemy.routed = true;
      enemy.sieging = false;
      enemy.charge = 0;
      showHit(enemy.x, enemy.y - 21, "#e6c183");
    }
    if (enemy.routed) {
      enemy.progress = Math.max(0, enemy.progress - spec.speed * 1.6 * dt);
      positionEnemy(enemy);
      continue;
    }
    enemy.slowed -= dt;
    enemy.broken -= dt;
    enemy.cooldown -= dt;
    if (spec.heal) healAlly(enemy, dt);
    if (enemy.sieging) {
      attackWall(enemy);
      head[enemy.lane] = enemy.progress;
      continue;
    }
    const reach = spec.range || 28;
    const nearby = defenders.filter(slot => canOrder(slot.unit) && slot.line.progress - enemy.progress <= reach && slot.line.progress - enemy.progress >= -13);
    const defending = (spec.range ? nearby.find(slot => slot.unit.id !== "shield") : nearby.find(slot => slot.unit.id === "shield")) || nearby[0];
    if (defending) {
      const unit = defending.unit;
      contact(enemy);
      contact(unit);
      if (enemy.id === "runner" && enemy.charge > .65) {
        const pikes = nearby.find(slot => slot.unit.id === "pike" && slot.unit.recovery <= 0);
        if (pikes) {
          pikes.unit.swing = swingDuration;
          contact(pikes.unit);
          hurtEnemy(enemy, 31 * state.squadPower, true);
          showHit(enemy.x, enemy.y - 12, "#fff2b0");
        } else {
          hurtSquad(unit, 16);
        }
      }
      enemy.charge = 0;
      if (enemy.hp > 0 && enemy.cooldown <= 0 && unit.hp > 0) {
        const screened = spec.range && nearby.some(slot => slot !== defending && slot.line === defending.line && slot.unit.id === "shield" && slot.unit.recovery <= 0);
        enemyAttack(enemy, defending, screened);
      }
    } else {
      const speed = spec.speed * (enemy.slowed > 0 ? .48 : 1) * (1 + Math.min(1, enemy.charge) * .55);
      const limit = head[enemy.lane] === -Infinity ? routeLength : head[enemy.lane] - 18;
      enemy.charge = enemy.id === "runner" && enemy.slowed <= 0 && limit > enemy.progress + 1 ? enemy.charge + dt : 0;
      enemy.progress = Math.min(routeLength, Math.max(enemy.progress, Math.min(limit, enemy.progress + speed * dt)));
      positionEnemy(enemy);
      if (enemy.progress >= routeLength) {
        enemy.sieging = true;
        enemy.cooldown = .5;
        enemy.charge = 0;
      }
    }
    if (enemy.hp > 0) head[enemy.lane] = enemy.progress;
  }
}

function update(dt) {
  state.time += dt;
  updateImpacts(dt);
  const defenders = squadSlots();
  if (!state.battleOver) {
    while (state.queue[0]?.spawnAt <= state.time) {
      const { id } = state.queue.shift();
      const spec = enemies[id];
      const lane = state.spawnLane = ((state.spawnLane ?? 2) + 1) % 3;
      state.enemies.push({ id, spec, hp: spec.hp, morale: 100, progress: 0, x: route[0][0], y: route[0][1], lane, slowed: 0, broken: 0, charge: 0, cooldown: .3, healCooldown: .35 });
    }
  }
  const signal = signalCount();
  const acting = slots.filter(slot => slot.unit && (!slot.line || slot.unit.hp > 0));
  for (const slot of acting) {
    if (slot.line) {
      if (animateUnit(slot.unit, dt)) routSquad(slot);
      updateSquad(slot, dt, signal);
    } else {
      slot.unit.recoil = Math.max(0, (slot.unit.recoil || 0) - dt);
      updateTower(slot, dt);
    }
  }
  updateEnemies(dt, defenders);
  updateWagon(dt, defenders);
  state.enemies = state.enemies.filter(enemy => enemy.hp > 0 && (!enemy.routed || enemy.progress > 0));
  if (state.health === 0) {
    finishWave();
  } else if (!state.queue.length && !state.enemies.length && !state.shots.some(shot => shot.hostile)) {
    if (!wagonCargo() && !defenders.some(slot => slot.unit?.moving)) {
      finishWave();
    } else if (!state.battleOver) {
      state.battleOver = true;
      refresh();
    }
  }
  state.uiClock += dt;
  if (state.uiClock >= .11) {
    state.uiClock = 0;
    refresh();
  }
}

function drawEnemy(enemy) {
  const { x, y, spec } = enemy;
  const scale = (enemy.id === "boss" ? 1.15 : .77) * battlefieldArtScale;
  paintFormation(ctx, enemy.id, x, y, scale, enemy.routed ? 1 : -1, enemy.sieging ? 0 : enemy.progress / 12,
    enemy.slowed > 0, swingPose(enemy), (enemy.hit || 0) / .2);
  if (enemy.hp === spec.hp && enemy.morale >= 100 && enemy.id !== "boss") return;
  const width = 34 * scale;
  const barY = y - 32 * scale;
  ctx.fillStyle = "#322320";
  ctx.fillRect(x - width / 2, barY, width, 7);
  ctx.fillStyle = enemy.broken > 0 ? "#e7acde" : "#ed947a";
  ctx.fillRect(x - width / 2, barY, width * enemy.hp / spec.hp, 3);
  ctx.fillStyle = enemy.morale < moraleLimit ? "#f69666" : "#d8b96b";
  ctx.fillRect(x - width / 2, barY + 4, width * enemy.morale / 100, 2);
  if (enemy.routed) {
    ctx.font = "bold 16px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("↗", x, barY - 2);
  }
}

function swingPose(unit) {
  if (!unit.swing) return 0;
  const elapsed = swingDuration - unit.swing;
  const raised = meleeWindup * .65;
  if (elapsed < raised) return -1.1 * elapsed / raised;
  if (elapsed < meleeWindup) return -1.1 + 2.08 * (elapsed - raised) / (meleeWindup - raised);
  return .98 * unit.swing / (swingDuration - meleeWindup);
}

function drawActors() {
  const actors = state.enemies.map(enemy => ({ y: enemy.y, paint: () => drawEnemy(enemy) }));
  for (const slot of slots) {
    const unit = slot.unit;
    if (!unit) continue;
    if (!slot.line) {
      actors.push({ y: slot.y, paint: () => paintTower(ctx, unit.id, slot.x, slot.y + 8, battlefieldArtScale, unit.aim, (unit.recoil || 0) / recoilDuration) });
      continue;
    }
    if (unit.hp <= 0) continue;
    if (unit.sheltered) {
      const [x, y] = slot.courtyard;
      actors.push({ y, paint: () => paintFormation(ctx, unit.id, x, y + 14, battlefieldArtScale * .98) });
      continue;
    }
    const travel = unit.moving || unit.sortie;
    let x = slot.x;
    let y = slot.y + 16;
    if (travel) {
      [x, y] = routePosition(travel.progress);
      y += unit.sortie ? -25 : slot.number === 1 ? -15 : 15;
    }
    const facing = unit.moving || unit.sortie?.returning ? -1 : 1;
    actors.push({ y, paint: () => paintFormation(ctx, unit.id, x, y, 1.13 * battlefieldArtScale, facing,
      travel ? travel.progress / 10 : 0, false, swingPose(unit), (unit.hit || 0) / .2) });
  }
  actors.sort((a, b) => a.y - b.y);
  for (const actor of actors) actor.paint();
}

function draw() {
  ctx.drawImage(terrain, 0, 0);
  drawCover(ctx, units[state.selected]?.kind === "tower" || Boolean(state.orderSlot && !state.orderSlot.line));
  if (state.wagonGuard && !state.battleOver) {
    const { x, y } = lines[0];
    const barY = y - wagonLift + 20;
    ctx.fillStyle = "#252317";
    ctx.fillRect(x - 22, barY, 44, 4);
    ctx.fillStyle = "#eac67c";
    ctx.fillRect(x - 22, barY, 44 * state.wagonTime / loadTime, 4);
  }
  drawActors();
  for (const shot of state.shots) paintBattleShot(ctx, shot);
  for (const effect of state.effects) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, effect.time * 6);
    const [x, y] = effect.to;
    if (effect.from) {
      artLine(ctx, effect.color, 2, effect.from, effect.to);
    } else {
      const expansion = effect.burst ? (.38 - effect.time) * 95 : (.24 - effect.time) * 60;
      for (let i = 0; i < 6; i++) {
        const angle = i * Math.PI / 3 + .24;
        const size = effect.burst ? 4.6 : 2;
        ellipse(ctx, effect.burst ? "#d9ab76a8" : effect.color,
          x + Math.cos(angle) * expansion, y + Math.sin(angle) * expansion * .61, size, size * .7);
      }
      ellipse(ctx, effect.color, x, y, effect.burst ? 5 : 3, effect.burst ? 3 : 2);
    }
    ctx.restore();
  }
}

function artPortrait(id) {
  const portrait = document.createElement("canvas");
  portrait.width = 144;
  portrait.height = 104;
  const g = portrait.getContext("2d");
  if (id === "citadel") {
    const { x, y, width, height } = bastionBounds;
    const scale = 100 / height;
    g.drawImage(terrain, x, y, width, height, (portrait.width - width * scale) / 2, 2, width * scale, 100);
  } else if (id === "wagon") {
    const { x, y } = lines[0];
    g.drawImage(terrain, x - 66, y - wagonLift - 33, 102, 68, 12, 12, 120, 80);
  } else if (formations[id]) {
    paintFormation(g, id, 72, 66, id === "boss" ? 2 : 2.15, enemies[id] ? -1 : 1);
  } else {
    paintTower(g, id, 72, 69, 1.7);
  }
  return portrait;
}

function fillGallery() {
  const grouped = [
    ["Гарнизон", Object.entries(units).filter(([, spec]) => spec.kind === "squad")],
    ["Враги", Object.entries(enemies)],
    ["Башни", Object.entries(units).filter(([, spec]) => spec.kind === "tower")],
    ["Постройки", [["wagon", { name: "Обоз" }], ["citadel", { name: "Цитадель" }]]]
  ];
  for (const [title, entries] of grouped) {
    const section = document.createElement("section");
    const heading = document.createElement("h3");
    heading.textContent = title;
    const grid = document.createElement("div");
    grid.className = "gallery-grid";
    for (const [id, spec] of entries) {
      const tile = document.createElement("figure");
      const picture = artPortrait(id);
      const label = document.createElement("figcaption");
      picture.setAttribute("aria-hidden", "true");
      label.textContent = spec.name;
      tile.append(picture, label);
      grid.append(tile);
    }
    section.append(heading, grid);
    ui["gallery-content"].append(section);
  }
}

function addSlot(x, y, number, line = null) {
  const button = document.createElement("button");
  button.className = line ? "slot squad" : "slot tower";
  if (line?.index === 2) button.classList.add("covered");
  button.style.left = (x / canvas.width * 100) + "%";
  button.style.top = (y / canvas.height * 100) + "%";
  const bar = document.createElement("span");
  bar.className = "slot-health";
  button.append(document.createElement("span"), bar);
  const courtyard = line ? courtyardPositions[line.index * 2 + number - 1] : null;
  const slot = { x, y, number, line, button, courtyard };
  button.addEventListener("click", () => clickSlot(slot));
  ui.slots.append(button);
  slots.push(slot);
}

for (const [index, [x, y]] of towerPositions.entries()) addSlot(x, y, index + 1);
for (const line of lines) {
  addSlot(line.x + 25, line.y - 29, 1, line);
  addSlot(line.x - 24, line.y + 29, 2, line);
  const label = document.createElement("div");
  label.className = line.index === 0 ? "map-label line-label wagon" : "map-label line-label";
  label.textContent = line.name;
  label.style.left = line.x / canvas.width * 100 + "%";
  label.style.top = (line.y + 55) / canvas.height * 100 + "%";
  ui.map.append(label);
}
for (const [id, spec] of Object.entries(units)) {
  const button = makeCard(spec, spec.price, artPortrait(id));
  button.classList.add(spec.kind);
  button.addEventListener("click", () => {
    state.selected = state.selected === id ? null : id;
    state.orderSlot = null;
    state.message = "";
    refresh();
  });
  catalogButtons.set(id, button);
  ui.catalog.append(button);
}
for (const [kind, id] of [["squad", "show-squads"], ["tower", "show-towers"]]) {
  ui[id].addEventListener("click", () => {
    state.category = kind;
    if (units[state.selected]?.kind !== kind) state.selected = null;
    state.message = "";
    refresh();
  });
}
ui.speed.addEventListener("click", () => {
  state.speed = state.speed === 1 ? 2 : 1;
  refresh();
});
ui.pause.addEventListener("click", () => {
  if (state.phase !== "active") return;
  state.paused = !state.paused;
  refresh();
});
ui.retreat.addEventListener("click", startRetreat);
ui.raid.addEventListener("click", startSortie);
ui.repair.addEventListener("click", clickRepair);
ui.launch.addEventListener("click", launch);
ui.reset.addEventListener("click", reset);
ui["show-art"].addEventListener("click", () => {
  if (!ui["gallery-content"].children.length) fillGallery();
  ui["art-gallery"].showModal();
});

reset();
let previous = performance.now();
function frame(now) {
  const elapsed = Math.min(.04, (now - previous) / 1000) * state.speed;
  previous = now;
  if (!state.paused && !ui["art-gallery"].open) {
    if (state.phase === "active") {
      const steps = Math.max(1, Math.ceil(elapsed / .02));
      for (let i = 0; i < steps && state.phase === "active"; i++) update(elapsed / steps);
    } else if (state.phase === "ready" || state.phase === "upgrade") {
      for (const slot of squadSlots()) if (slot.unit?.hp > 0) animateUnit(slot.unit, elapsed);
      state.uiClock += elapsed;
      if (state.uiClock >= .15) {
        state.uiClock = 0;
        refresh();
      }
    }
    for (const effect of state.effects) effect.time -= elapsed;
    state.effects = state.effects.filter(effect => effect.time > 0);
  }
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
