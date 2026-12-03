"use strict";

const units = {
  shield: { kind: "squad", name: "Щитоносцы", icon: "⛨", price: 65, hp: 750, refill: 32, damage: 16, cooldown: .72, detail: "Держат рубеж и прикрывают соседей от стрел" },
  pike: { kind: "squad", name: "Копейщики", icon: "⚔", price: 55, hp: 498, refill: 24, damage: 24, cooldown: .76, detail: "Сбивают разгон бегунов. На удержании позиции встречают конницу пиками" },
  raiders: { kind: "squad", name: "Налётчики", icon: "⚑", price: 70, hp: 474, refill: 30, damage: 17, cooldown: .6, sortieDamage: 78, detail: "Вылазка к вражеским отрядам поддержки и стрелкам" },
  bowmen: { kind: "squad", name: "Лучники", icon: "➶", price: 55, hp: 345, refill: 24, damage: 19, cooldown: .9, range: 130, detail: "Стреляют по любому врагу в радиусе. Дымники в приоритете, в упор урон ниже" },
  banner: { kind: "squad", name: "Знаменосцы", icon: "⚑", price: 50, hp: 435, refill: 22, damage: 12, cooldown: .85, detail: "У соседей в радиусе 85 мораль в бою падает вдвое медленнее" },
  scouts: { kind: "squad", name: "Конные дозорные", icon: "♞", price: 70, hp: 390, refill: 28, damage: 13, cooldown: .8, mounted: true, sortieDamage: 85, detail: "Удар с разгона. Быстрая вылазка за поддержкой врага. Грузят обоз за 2,5 с" },
  crossbow: { kind: "tower", name: "Арбалетчики", icon: "➶", price: 50, damage: 26, cooldown: .63, detail: "Расчёт на башне. Добивает раненых", color: "#f8d28e" },
  ballista: { kind: "tower", name: "Баллиста", icon: "⌖", price: 70, damage: 36, cooldown: 1.02, detail: "Пробивает до трёх врагов в ряд", color: "#ffdc98" },
  mortar: { kind: "tower", name: "Катапульта", icon: "✹", price: 80, damage: 27, cooldown: 1.42, detail: "Бьёт по скоплению врагов", color: "#ffb777" },
  frost: { kind: "tower", name: "Морозная башня", icon: "❄", price: 60, damage: 8, cooldown: .78, detail: "Замедляет и сбивает разгон", color: "#b5e6ff" },
  rune: { kind: "tower", name: "Рунная башня", icon: "✦", price: 65, damage: 17, cooldown: .86, detail: "Снимает броню на 5 секунд", color: "#e4a4ed" },
  signal: { kind: "tower", name: "Сигнальная башня", icon: "⚑", price: 55, detail: "Ускоряет вылазки и выход из крепости" }
};

const enemies = {
  raider: { name: "Налётчики", hp: 138, speed: 73, damage: 7, wallDamage: 12 },
  runner: { name: "Бегуны", hp: 117, speed: 83, damage: 9, wallDamage: 12, chargeDamage: 16 },
  heavy: { name: "Громилы", hp: 498, speed: 56, damage: 26, wallDamage: 24, armor: .30 },
  archer: { name: "Стрелки", hp: 153, speed: 74, damage: 16, wallDamage: 12, range: 67 },
  shaman: { name: "Шаманы", hp: 210, speed: 64, damage: 7, wallDamage: 12, heal: 24 },
  boss: { name: "Вожак", hp: 1710, speed: 50, damage: 42, wallDamage: 60, armor: .28 },
  pavise: { name: "Павезники", hp: 235, speed: 61, damage: 12, wallDamage: 15, arrowGuard: .60, detail: "Огромные щиты гасят 60% урона от стрел. Баллиста и катапульта пробивают заслон." },
  howler: { name: "Ревуны", hp: 190, speed: 76, damage: 10, wallDamage: 12, moraleDamage: 9, detail: "Каждый удар отнимает 9 пунктов морали. Знаменосцы смягчают эффект." },
  drummer: { name: "Барабанщики", hp: 150, speed: 63, damage: 7, wallDamage: 12, drums: true, detail: "Враги рядом атакуют на треть чаще. Налётчики выбирают барабанщиков для вылазки." },
  sapper: { name: "Дымники", hp: 170, speed: 68, damage: 9, wallDamage: 15, smoke: true, detail: "Цели рядом с дымником получают меньше урона от башен. Лучники стреляют по дымникам в первую очередь." },
  ram: { name: "Таранщики", hp: 380, speed: 55, damage: 11, wallDamage: 90, detail: "Слабы в драке, но каждый удар тарана снимает 90 HP со стены." },
  cavalry: { name: "Тяжёлые всадники", hp: 270, speed: 79, damage: 19, wallDamage: 21, armor: .15, mounted: true, chargeDamage: 53, detail: "Разгоняются и опускают копья. Удерживающие позицию копейщики останавливают натиск." },
  marshal: { name: "Чёрный маршал", hp: 1480, speed: 76, damage: 37, wallDamage: 57, armor: .28, mounted: true, chargeDamage: 90, detail: "Ведёт последний штурм. Если копья, смола или мороз собьют его разгон, продолжит бой пешим." }
};

const marshalOnFoot = { ...enemies.marshal, speed: 50, damage: 29, wallDamage: 38, armor: .15, mounted: false, chargeDamage: 0 };

const waves = [
  { title: "Разведка", groups: [["raider", 8, .82]] },
  { title: "Быстрый налёт", tip: "Ревуны бьют по морали. Знаменосцы помогут удержать строй.", groups: [["runner", 5, .62], ["howler", 2, .55], ["raider", 1, .55], ["archer", 3, .63]] },
  { title: "Под прикрытием щитов", tip: "Павезники гасят стрелы, барабанщик ускоряет атаки соседей.", groups: [["pavise", 3, .5], ["drummer", 1, .5], ["raider", 4, .57], ["heavy", 2, .5], ["shaman", 1, .65]] },
  { title: "Дым у ворот", tip: "Поставь копья на удержание против всадников. Лучники снимут дымников, пока пехота держит тараны.", groups: [["cavalry", 2, .57], ["runner", 2, .45], ["pavise", 3, .55], ["sapper", 2, .5], ["ram", 2, .55], ["archer", 3, .45], ["howler", 2, .5]] },
  { title: "Чёрный маршал", tip: "Копейщики, смола и мороз сбивают маршала с коня во время разгона. Следом идут тараны.", groups: [["cavalry", 2, .57], ["marshal", 1, .65], ["heavy", 2, .55], ["shaman", 1, .53], ["drummer", 1, .53], ["archer", 3, .44], ["runner", 2, .40], ["pavise", 2, .55], ["sapper", 1, .55], ["ram", 2, .55]] }
];

const squadRanks = [
  { name: "Новобранцы", experience: 0 },
  { name: "Зелёные", experience: 1000 },
  { name: "Опытные", experience: 3000 },
  { name: "Бывалые", experience: 5000 },
  { name: "Ветераны", experience: 10000 },
  { name: "Элита", experience: 20000 }
];
const waveExperience = 100;
const formatExperience = new Intl.NumberFormat("ru-RU");
const donjon = { name: "Донжон", price: 75, income: 30, detail: "Донжон приносит 30 золота после каждой отбитой волны" };

const ui = Object.fromEntries([
  "gold", "cargo", "health", "wave", "map", "catalog", "hint", "slots", "launch", "speed", "pause", "reset",
  "order-title", "order-text", "overlay", "overlay-title", "overlay-text", "overlay-actions",
  "command-title", "command-text", "attack", "hold", "retreat", "raid", "repair", "show-squads", "show-towers", "show-buildings", "donjon-label",
  "show-art", "art-gallery", "gallery-content",
  "show-hand", "card-hand", "close-hand", "hand-status", "hand-cards", "battle-cards", "wave-threats",
  "squad-stats", "squad-level", "squad-xp", "squad-waves", "squad-gear"
].map(id => [id, document.getElementById(id)]));
const slots = [];
const catalogButtons = new Map();
const catalogTabs = [["squad", "show-squads"], ["tower", "show-towers"], ["building", "show-buildings"]];
const income = 60;
const bastionHp = 1000;
const gateUpgradeHp = 150;
const gateRepairHp = 350;
const loadTime = 4;
const mountedLoadTime = 2.5;
const loadValue = 10;
const battlefieldArtScale = 2;
const moraleLimit = 20;
const rallyMorale = 50;
const advanceSpeed = 108;
const chargeThreshold = .65;
const attackTempo = 1.18;
const swingDuration = .32 * attackTempo;
const meleeWindup = .13 * attackTempo;
const recoilDuration = .22 * attackTempo;
const siegeInterval = 2.05 * attackTempo;
let state;

function reset() {
  state = {
    gold: 180, health: bastionHp, maxHealth: bastionHp, wave: 0, phase: "ready", speed: 1, paused: false,
    selected: null, orderSlot: null, category: "squad", hand: [], enemies: [], effects: [], shots: [], blows: [], queue: [], time: 0,
    wagonTime: 0, wagonGuard: null, banked: 0, totalBanked: 0, lostCargo: 0, battleOver: false,
    towerPower: 1, squadPower: 1, cardEffects: {}, preparedCards: [], hasDonjon: false, uiClock: 0, message: ""
  };
  for (const slot of slots) {
    slot.unit = null;
  }
  if (ui["card-hand"].open) ui["card-hand"].close();
  closeOverlay();
  refresh();
}

function squadSlots() {
  return slots.filter(slot => slot.courtyard);
}

function wagonCargo() {
  return squadSlots().reduce((sum, slot) => sum + (slot.unit?.cargo || 0), 0);
}

function signalCount() {
  return slots.filter(slot => slot.unit?.id === "signal").length;
}

function statusLine(unit) {
  if (unit.hp <= 0) return "Отряд разбит";
  if (unit.exitTime > 0) return "Выходит из крепости";
  if (unit.sheltered) return unit.routed && unit.morale <= rallyMorale ? "Приходит в себя · готовность выше 50%" : "Готов к приказу";
  if (unit.routed) return "Бежит к цитадели";
  if (unit.order === "retreat") return "Отступает к цитадели";
  if (unit.sortie) return "На вылазке";
  if (unit.combatFor > 0 && !unit.advancing) return "В бою";
  if (unit.order === "attack") return unit.advancing ? "Идёт в атаку" : "Ждёт противника на дороге";
  return unit.order === "guard" ? "Идёт к стенам" : "Держит позицию";
}

function canEngage(unit) {
  return unit?.hp > 0 && !unit.routed && !unit.sortie && !unit.sheltered && unit.order !== "retreat";
}

function canAttack(unit) {
  return unit?.hp > 0 && !unit.sortie && (!unit.routed || (unit.sheltered && unit.morale > rallyMorale));
}

function sortieTarget(unit) {
  return state.enemies
    .filter(enemy => enemy.hp > 0 && !enemy.routed && enemy.progress >= unit.progress - 240 && enemy.progress <= unit.progress + 16)
    .reduce((best, enemy) => {
      const rank = target => target.spec.drums || target.spec.smoke ? 3 : target.spec.heal ? 2 : target.spec.range ? 1 : 0;
      if (!best || rank(enemy) > rank(best) || (rank(enemy) === rank(best) && enemy.progress < best.progress)) return enemy;
      return best;
    }, null);
}

function squadLevel(unit) {
  return 1 + squadRanks.findLastIndex(rank => unit.experience >= rank.experience);
}

function squadRankMultiplier(unit) {
  return 1.05 ** (squadLevel(unit) - 1);
}

function squadMaxHp(unit) {
  return Math.round(unit.spec.hp * squadRankMultiplier(unit));
}

function squadPower(unit) {
  return state.squadPower * squadRankMultiplier(unit);
}

function grantExperience(unit, amount) {
  if (amount <= 0) return;
  const previousMax = squadMaxHp(unit);
  unit.experience += amount;
  if (unit.hp > 0) unit.hp += squadMaxHp(unit) - previousMax;
}

function squadMapPoint(slot) {
  const unit = slot.unit;
  if (!unit || unit.sheltered) {
    if (!unit?.exitTime) return slot.courtyard;
    const leaving = 1 - unit.exitTime / unit.exitDuration;
    const inside = [innerGatePoint[0], innerGatePoint[1] - 14];
    const outside = [gatePoint[0], gatePoint[1] - 14];
    const [from, to, fraction] = leaving < .65 ? [slot.courtyard, inside, leaving / .65]
      : [inside, outside, (leaving - .65) / .35];
    return from.map((coordinate, axis) => coordinate + (to[axis] - coordinate) * fraction);
  }
  const progress = unit.sortie?.progress ?? unit.progress;
  const [x, y] = routePosition(progress);
  const spread = Math.min(1, (routeLength - progress) / 64);
  const lane = ((slot.number - 1) % 3 - 1) * spread;
  return [x - lane * 15, y + lane * 34 - (1 - spread) * 14 - (unit.sortie ? 20 : 0)];
}

function startDeployment(unit, order) {
  unit.order = order;
  unit.routed = false;
  unit.progress = routeLength;
  unit.advanceCharge = 0;
  unit.exitDuration = (unit.spec.mounted ? .44 : .72) / (1 + .45 * signalCount());
  unit.exitTime = unit.exitDuration;
}

function resupplyPrice(unit) {
  return Math.ceil(unit.spec.refill * (1 - unit.hp / squadMaxHp(unit)));
}

function upgradePrice(unit) {
  return Math.ceil(unit.spec.price * (.6 + (unit.level - 1) * .25));
}

function refreshOrders() {
  const slot = state.orderSlot;
  const unit = slot?.unit;
  for (const id of ["attack", "hold", "retreat", "raid", "repair"]) ui[id].hidden = true;
  ui["squad-stats"].hidden = !unit || !slot.courtyard;
  ui["command-title"].textContent = unit ? unit.spec.name + (slot.courtyard ? "" : " · ур. " + unit.level) : "Приказы";
  if (!unit) {
    ui["command-text"].textContent = state.phase === "active"
      ? "Выбери отряд на карте и отдай ему приказ."
      : "Выбери отряд во дворе, чтобы пополнить потери.";
    return;
  }
  if (!slot.courtyard) {
    ui["command-text"].textContent = unit.spec.detail;
    if (state.phase !== "ready" || unit.level === 3 || unit.id === "signal") return;
    const price = upgradePrice(unit);
    ui.repair.hidden = false;
    ui.repair.textContent = "Улучшить · " + price + " ●";
    ui.repair.disabled = state.gold < price;
    return;
  }
  const displayedMorale = unit.routed && unit.sheltered && unit.morale > rallyMorale
    ? Math.ceil(unit.morale) : Math.floor(unit.morale);
  const level = squadLevel(unit);
  const nextRank = squadRanks[level];
  const maxHp = squadMaxHp(unit);
  ui["squad-level"].textContent = level + " · " + squadRanks[level - 1].name;
  ui["squad-xp"].textContent = formatExperience.format(Math.floor(unit.experience)) +
    (nextRank ? " / " + formatExperience.format(nextRank.experience) : "");
  ui["squad-waves"].textContent = unit.wavesCleared;
  ui["squad-gear"].textContent = "Уровень " + unit.gearLevel;
  ui["command-text"].textContent = (unit.sheltered ? "Двор" : unit.progress >= coverStart ? "Под прикрытием башен" : "На дороге") +
    " · " + Math.ceil(unit.hp) + "/" + maxHp +
    " HP · Мораль " + displayedMorale + "% · " + statusLine(unit) + (unit.cargo ? " · Груз " + unit.cargo + " ●" : "");
  if (state.phase === "ready" && unit.hp < maxHp) {
    const price = resupplyPrice(unit);
    ui.repair.hidden = false;
    ui.repair.textContent = "Пополнить · " + price + " ●";
    ui.repair.disabled = state.gold < price;
  }
  if (state.phase !== "active") return;
  for (const id of ["attack", "hold", "retreat"]) ui[id].hidden = false;
  ui.attack.disabled = !canAttack(unit) || (unit.order === "attack" && !unit.routed);
  ui.hold.disabled = !canAttack(unit) || unit.sheltered || unit.routed || unit.order === "hold";
  ui.retreat.disabled = unit.hp <= 0 || unit.routed || (unit.sheltered && unit.exitTime <= 0) || unit.order === "retreat";
  if (unit.spec.sortieDamage) {
    ui.raid.hidden = false;
    ui.raid.textContent = unit.raidCooldown > 0 ? "Вылазка · " + Math.ceil(unit.raidCooldown) + " с" : "Вылазка";
    ui.raid.disabled = !canEngage(unit) || unit.recovery > 0 || unit.raidCooldown > 0 || !sortieTarget(unit);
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
  ui["show-hand"].textContent = "Карты · " + state.hand.length;
  ui["show-hand"].disabled = !ready && !active;
  ui.launch.disabled = !(ready || (active && state.battleOver && !squadSlots().some(slot => slot.unit?.order === "retreat")));
  ui.launch.textContent = ready ? "Начать волну " + (state.wave + 1)
    : state.battleOver && active ? "Завершить волну" : { active: "Идёт бой", upgrade: "Выберите усиление", won: "Перевал удержан", lost: "Бастион пал" }[state.phase];
  const wave = waves[state.wave];
  ui["order-title"].textContent = state.battleOver && active ? "Эвакуация обоза" : wave.title;
  const counts = new Map();
  for (const [id, count] of wave.groups) counts.set(id, (counts.get(id) || 0) + count);
  const preview = Array.from(counts, ([id, count]) => enemies[id].name + " ×" + count).join(" · ");
  const remaining = state.enemies.filter(enemy => enemy.hp > 0 && !enemy.routed).length + state.queue.length;
  const besieging = state.enemies.filter(enemy => enemy.hp > 0 && enemy.sieging && !enemy.routed).length;
  const loading = state.wagonGuard ? " · Погрузка " + Math.ceil(wagonLoadTime(state.wagonGuard) - state.wagonTime) + " с" : "";
  ui["order-text"].textContent = state.battleOver && active ? "Бой окончен. Отведи отряд с грузом или заверши волну."
    : active ? "Врагов осталось " + remaining + (besieging ? " · У стены " + besieging : "") + " · Спасено " + state.banked + " ●" + loading : preview;
  const marshal = active && state.enemies.find(enemy => enemy.id === "marshal" && enemy.hp > 0 && !enemy.routed);
  ui["wave-threats"].textContent = ready ? wave.tip || "" : marshal
    ? (marshal.spec.mounted ? (marshal.charge >= chargeThreshold ? "Чёрный маршал идёт в натиск!" : "Чёрный маршал на коне") : "Чёрный маршал сбит с коня")
    : "";
  ui["wave-threats"].hidden = !ui["wave-threats"].textContent;
  const effects = Object.entries(state.cardEffects).filter(([id]) => cardActive(id)).map(([id, end]) =>
    battleCards[id].name + " · " + Math.ceil(end - state.time) + " с");
  if (state.bounty && !state.battleOver) effects.push("Трофеи +" + state.bounty + " ● за разгром");
  const prepared = state.preparedCards.map(id => battleCards[id].name);
  ui["battle-cards"].textContent = [...effects, ...(prepared.length ? ["Готовятся: " + prepared.join(", ")] : [])].join(" · ");
  ui["battle-cards"].hidden = !ui["battle-cards"].textContent;
  const chosen = units[state.selected];
  const hint = state.message || (state.category === "building"
    ? (state.hasDonjon ? "Донжон построен. Доход за отбитую волну +" + donjon.income + " ●." : "Построить донжон можно до первой волны или между волнами.")
    : chosen
    ? chosen.name + " · выбери свободное место " + (chosen.kind === "tower" ? "для башни." : "во дворе.")
    : "Обоз даёт 10 золота за 4 секунды на позиции. Груз поступает в казну после возвращения во двор.");
  if (ui.hint.textContent !== hint) ui.hint.textContent = hint;
  for (const [id, button] of catalogButtons) {
    const spec = units[id];
    button.hidden = spec.kind !== state.category;
    button.disabled = locked;
    button.setAttribute("aria-pressed", state.selected === id);
    button.querySelector(".price").classList.toggle("expensive", state.gold < spec.price);
  }
  for (const [kind, id] of catalogTabs) ui[id].setAttribute("aria-pressed", state.category === kind);
  const donjonAvailable = state.gold >= donjon.price;
  donjonButton.hidden = state.category !== "building";
  donjonButton.disabled = !ready || state.hasDonjon || !donjonAvailable;
  donjonButton.querySelector("strong").textContent = state.hasDonjon ? "Донжон построен" : "Построить донжон";
  const donjonPrice = donjonButton.querySelector(".price");
  donjonPrice.textContent = (state.hasDonjon ? "+" + donjon.income : donjon.price) + " ●";
  donjonPrice.setAttribute("aria-label", state.hasDonjon ? donjon.income + " золота за волну" : donjon.price + " золота");
  donjonPrice.classList.toggle("expensive", !state.hasDonjon && !donjonAvailable);
  ui["donjon-label"].hidden = !state.hasDonjon;
  for (const slot of slots) {
    const unit = slot.unit;
    const isSquad = Boolean(slot.courtyard);
    const dead = Boolean(isSquad && unit && unit.hp === 0);
    const mismatch = Boolean(!unit && chosen && (isSquad ? "squad" : "tower") !== chosen.kind);
    const build = !unit && !mismatch && chosen && state.gold >= chosen.price;
    slot.button.disabled = locked || mismatch || (active && !unit);
    slot.button.setAttribute("aria-pressed", state.orderSlot === slot);
    slot.button.classList.toggle("mismatch", mismatch);
    slot.button.classList.toggle("active", state.orderSlot === slot);
    slot.button.classList.toggle("ready", Boolean(ready && build));
    slot.button.classList.toggle("defeated", dead);
    slot.button.classList.toggle("routed", Boolean(unit?.routed));
    slot.button.classList.toggle("sheltered", Boolean(unit?.sheltered));
    slot.button.classList.toggle("traveling", Boolean(unit?.advancing || unit?.order === "retreat" || unit?.sortie));
    slot.button.classList.toggle("covered", Boolean(isSquad && unit && !unit.sheltered && unit.progress >= coverStart));
    slot.button.classList.toggle("illustrated", Boolean(unit && !dead));
    slot.button.hidden = isSquad && active && !unit;
    if (isSquad) placeSquadButton(slot);
    slot.button.dataset.cargo = unit?.cargo ? "+" + unit.cargo : "";
    const icon = slot.button.firstElementChild;
    icon.textContent = dead ? "✕" : unit?.spec.icon || "+";
    const bar = slot.button.lastElementChild;
    bar.hidden = !isSquad || !unit;
    if (isSquad && unit) {
      bar.style.setProperty("--hp", unit.hp / squadMaxHp(unit) * 100 + "%");
      bar.style.setProperty("--morale", unit.morale + "%");
    }
    const label = isSquad ? (unit?.sheltered || !unit ? "Двор · место " : "Отряд ") + slot.number : "Слот башни " + slot.number;
    const title = unit ? label + " · " + unit.spec.name : label;
    slot.button.title = title;
    slot.button.setAttribute("aria-label", title);
  }
  refreshOrders();
}

function placeSquadButton(slot) {
  const [x, y] = squadMapPoint(slot);
  slot.button.style.left = x / canvas.width * 100 + "%";
  slot.button.style.top = y / canvas.height * 100 + "%";
}

function clickSlot(slot) {
  state.message = "";
  if (slot.unit) {
    state.selected = null;
    state.orderSlot = state.orderSlot === slot ? null : slot;
  } else if (state.phase === "ready") {
    if (state.selected) {
      const id = state.selected;
      const spec = units[id];
      if ((slot.courtyard ? "squad" : "tower") !== spec.kind) return;
      if (state.gold >= spec.price) {
        state.gold -= spec.price;
        slot.unit = slot.courtyard
          ? { id, spec, hp: spec.hp, morale: 100, experience: 0, wavesCleared: 0, gearLevel: 1,
              progress: routeLength, order: "hold", sheltered: true,
              exitTime: 0, cooldown: 0, recovery: 0, raidCooldown: 0, cargo: 0 }
          : { id, spec, level: 1, cooldown: 0 };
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
  const cost = slot.courtyard ? resupplyPrice(unit) : upgradePrice(unit);
  if (!cost || state.gold < cost || (!slot.courtyard && (unit.level >= 3 || unit.id === "signal"))) return;
  state.gold -= cost;
  if (slot.courtyard) {
    if (!unit.hp) Object.assign(unit, { experience: 0, wavesCleared: 0, morale: 100, routed: false });
    unit.hp = squadMaxHp(unit);
  }
  else unit.level++;
  refresh();
}

function giveOrder(order) {
  const slot = state.orderSlot;
  const unit = slot?.unit;
  if (state.phase !== "active" || !slot?.courtyard || !unit || unit.hp <= 0) return;
  if (order === "attack") {
    if (!canAttack(unit)) return;
    if (unit.sheltered && unit.exitTime <= 0) startDeployment(unit, "attack");
    else unit.order = "attack";
  } else if (order === "hold") {
    if (unit.routed || unit.sheltered || unit.sortie) return;
    unit.order = "hold";
    unit.advancing = false;
    unit.advanceCharge = 0;
  } else if (order === "retreat") {
    if (unit.routed || (unit.sheltered && unit.exitTime <= 0)) return;
    if (unit.sortie) unit.progress = unit.sortie.progress;
    unit.sortie = null;
    if (unit.sheltered) returnToCourtyard(unit);
    else unit.order = "retreat";
  }
  state.message = "";
  refresh();
}

function startSortie() {
  const slot = state.orderSlot;
  const unit = slot?.unit;
  if (state.phase !== "active" || !unit?.spec.sortieDamage || !canEngage(unit) || unit.recovery > 0 || unit.raidCooldown > 0) return;
  const target = sortieTarget(unit);
  if (!target) return;
  unit.sortie = { progress: unit.progress, target, returning: false };
  unit.advanceCharge = 0;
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
  corner.textContent = (upgrade.rank || "A") + "\n" + upgrade.suit;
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

function healSquads(fraction) {
  for (const { unit } of squadSlots()) {
    if (unit?.hp > 0) {
      const maxHp = squadMaxHp(unit);
      unit.hp = Math.min(maxHp, unit.hp + maxHp * fraction);
    }
  }
}

const battleCards = {
  tar: { name: "Смоляной заслон", duration: 12 },
  bolts: { name: "Бронебойные болты", duration: 14 },
  cover: { name: "Под щитами", duration: 10 },
  bounty: { name: "Трофейная охота" }
};

function startBattleCard(id) {
  if (id === "bounty") state.bounty = (state.bounty || 0) + 8;
  else state.cardEffects[id] = Math.max(state.time, state.cardEffects[id] || 0) + battleCards[id].duration;
}

function armBattleCard(id) {
  if (state.phase === "active" && !state.battleOver) startBattleCard(id);
  else state.preparedCards.push(id);
}

function cardActive(id) {
  return state.phase === "active" && !state.battleOver && state.cardEffects[id] > state.time;
}

const cardPools = [
  [
    { name: "Плотный залп", suit: "♠", icon: "➶", detail: "Урон всех башен +20% до конца забега", apply: () => { state.towerPower += .20; } },
    { name: "Смена караула", suit: "♥", red: true, icon: "⚔", detail: "Урон отрядов +20% до конца забега. Выжившим +25% HP", apply: () => {
      state.squadPower += .20;
      healSquads(.25);
    } },
    { name: battleCards.bolts.name, rank: "J", suit: "♠", icon: "➶", detail: "14 секунд башни игнорируют броню и павезы", apply: () => armBattleCard("bolts") },
    { name: "Грамота за службу", rank: "Q", suit: "♦", red: true, icon: "✦", detail: "Каждый живой отряд сразу получает 350 опыта", apply: () => {
      for (const { unit } of squadSlots()) if (unit?.hp > 0) grantExperience(unit, 350);
    } }
  ],
  [
    { name: "Укрепление ворот", suit: "♦", red: true, icon: "♜", detail: "Макс. HP бастиона +" + gateUpgradeHp + ". Восстанавливает " + gateRepairHp + " HP", apply: () => {
      state.maxHealth += gateUpgradeHp;
      state.health = Math.min(state.maxHealth, state.health + gateRepairHp);
    } },
    { name: "Походный лазарет", rank: "Q", suit: "♥", red: true, icon: "✚", detail: "Восстанавливает выжившим отрядам 50% от максимума HP", apply: () => { healSquads(.5); } },
    { name: battleCards.cover.name, rank: "K", suit: "♥", red: true, icon: "⛨", detail: "10 секунд свои отряды получают на 40% меньше урона", apply: () => armBattleCard("cover") }
  ],
  [
    { name: "Сбор под знамёнами", rank: "K", suit: "♣", icon: "⚑", detail: "+45 пунктов морали всем живым отрядам", apply: () => {
      for (const { unit } of squadSlots()) if (unit?.hp > 0) unit.morale = Math.min(100, unit.morale + 45);
    } },
    { name: "Казённый резерв", rank: "J", suit: "♦", red: true, icon: "●", detail: "+70 золота в казну", apply: () => { state.gold += 70; } },
    { name: battleCards.tar.name, rank: "Q", suit: "♣", icon: "✹", detail: "12 секунд враги в секторе башен идут на 45% медленнее и теряют разгон", apply: () => armBattleCard("tar") },
    { name: battleCards.bounty.name, rank: "J", suit: "♣", icon: "●", detail: "+8 золота за каждый уничтоженный в этой волне вражеский отряд", apply: () => armBattleCard("bounty") }
  ]
];

function canPlayCard() {
  return state.phase === "ready" || (state.phase === "active" && state.paused);
}

function renderHand(message = "") {
  const cards = state.hand.map(card => {
    const button = makeUpgradeCard(card);
    button.addEventListener("click", () => {
      const index = state.hand.indexOf(card);
      if (index < 0 || !canPlayCard() || !ui["card-hand"].open) return;
      card.apply();
      state.hand.splice(index, 1);
      refresh();
      renderHand("Сыграно: «" + card.name + "».");
      (ui["hand-cards"].children[Math.min(index, state.hand.length - 1)] || ui["close-hand"]).focus();
    });
    return button;
  });
  const timing = state.phase === "ready" || state.battleOver
    ? "Временные карты сработают, когда враг войдёт в сектор башен. Трофеи считаются с начала волны."
    : "Временные карты начнут отсчёт, когда продолжишь бой.";
  ui["hand-status"].textContent = [message, cards.length ? "Нажми на карту, чтобы её сыграть. " + timing : "В руке пока нет карт."]
    .filter(Boolean).join(" ");
  ui["hand-cards"].replaceChildren(...cards);
}

function openHand() {
  if (state.phase === "active") state.paused = true;
  if (!canPlayCard() || ui["card-hand"].open) return;
  refresh();
  renderHand();
  ui["card-hand"].showModal();
}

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
    const unit = slot.unit;
    if (!unit) continue;
    if (won && unit.hp > 0) {
      unit.wavesCleared++;
      grantExperience(unit, waveExperience);
    }
    Object.assign(unit, { cargo: 0, order: "hold", advancing: false, exitTime: 0, sortie: null,
      sheltered: true, recovery: 0, raidCooldown: 0, combatFor: 0 });
  }
  const donjonIncome = state.hasDonjon && won ? donjon.income : 0;
  state.gold += won ? income + donjonIncome : 0;
  state.paused = false;
  state.shots = [];
  state.blows = [];
  state.cardEffects = {};
  state.bounty = 0;
  state.message = "";
  const summary = (won ? "Доход бастиона +" + income + " ●. " : "") +
    (donjonIncome ? "Донжон +" + donjonIncome + " ●. " : "") + "Обоз +" + state.banked + " ●." +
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
  const actions = cardPools.map(pool => {
    const card = pool[Math.floor(Math.random() * pool.length)];
    const button = makeUpgradeCard(card);
    button.addEventListener("click", () => {
      if (state.phase !== "upgrade") return;
      state.hand.push({ ...card });
      state.wave++;
      state.phase = "ready";
      closeOverlay();
      refresh();
      ui.launch.focus();
    });
    return button;
  });
  refresh();
  showOverlay("Волна отбита", summary + " Выбери одну карту в руку.", actions);
}

function launch() {
  if (state.phase === "active" && state.battleOver) {
    if (!squadSlots().some(slot => slot.unit?.order === "retreat")) finishWave();
    return;
  }
  if (state.phase !== "ready") return;
  Object.assign(state, { phase: "active", time: 0, wagonTime: 0, wagonGuard: null, banked: 0, lostCargo: 0, battleOver: false, message: "", selected: null });
  state.preparedCards = state.preparedCards.filter(id => {
    if (id !== "bounty") return true;
    startBattleCard(id);
    return false;
  });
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
    if (slot.courtyard && canAttack(slot.unit)) startDeployment(slot.unit, "guard");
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
  const maxHp = unit.spec.kind === "squad" ? squadMaxHp(unit) : unit.spec.hp;
  if (unit.hp >= maxHp / 3) {
    unit.panicChecked = false;
  } else if (!unit.panicChecked) {
    unit.panicChecked = true;
    if (Math.random() < .5) unit.morale = Math.min(unit.morale, 10);
  }
}

function hurtEnemy(enemy, amount, ignoreArmor = false) {
  const armor = ignoreArmor || enemy.broken > 0 ? 0 : enemy.spec.armor || 0;
  const damage = Math.min(Math.max(0, enemy.hp), amount * (1 - armor));
  if (damage <= 0) return 0;
  enemy.hp -= damage;
  if (enemy.hp === 0 && state.bounty && !state.battleOver) state.gold += state.bounty;
  contact(enemy);
  enemy.hit = .2;
  if (enemy.hp > 0) lowerMoraleAtLowHealth(enemy);
  return damage;
}

function dealSquadDamage(unit, enemy, amount, ignoreArmor = false, arrow = false) {
  const damage = hurtEnemy(enemy, amount * squadPower(unit) * (arrow ? 1 - (enemy.spec.arrowGuard || 0) : 1), ignoreArmor);
  grantExperience(unit, damage);
}

function hurtSquad(unit, amount) {
  unit.hp = Math.max(0, unit.hp - amount * (cardActive("cover") ? .6 : 1));
  contact(unit);
  unit.hit = .2;
  if (unit.hp > 0) {
    lowerMoraleAtLowHealth(unit);
  } else if (unit.cargo) {
    state.lostCargo += unit.cargo;
    state.message = "Отряд разбит. Потеряно " + unit.cargo + " золота обоза.";
    unit.cargo = 0;
  }
  if (unit.hp === 0) unit.order = "hold";
}

function hasBanner(unit, defenders) {
  return canEngage(unit) && defenders.some(({ unit: ally }) => ally?.id === "banner" && ally !== unit &&
    canEngage(ally) && Math.abs(ally.progress - unit.progress) <= 85);
}

function animateUnit(unit, dt, inspired = false) {
  const fighting = unit.combatFor > 0;
  unit.combatFor = Math.max(0, (unit.combatFor || 0) - dt);
  unit.swing = Math.max(0, (unit.swing || 0) - dt);
  unit.hit = Math.max(0, (unit.hit || 0) - dt);
  if (unit.hp <= 0) return false;
  lowerMoraleAtLowHealth(unit);
  unit.morale = Math.min(100, Math.max(0, unit.morale + (fighting ? (inspired ? -2.5 : -5) : 3) * dt));
  return !unit.routed && !unit.sheltered && unit.morale < moraleLimit;
}

function routSquad(slot) {
  const unit = slot.unit;
  unit.progress = unit.sortie?.progress ?? unit.progress;
  unit.routed = true;
  unit.sortie = null;
  unit.order = "retreat";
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

function returnToCourtyard(unit) {
  state.gold += unit.cargo;
  state.banked += unit.cargo;
  state.totalBanked += unit.cargo;
  if (unit.cargo) state.message = "Груз доставлен · +" + unit.cargo + " золота.";
  unit.cargo = 0;
  Object.assign(unit, { order: "hold", advancing: false, sheltered: true, exitTime: 0, combatFor: 0, swing: 0 });
  refresh();
}

function updateSquad(slot, dt, signal) {
  const unit = slot.unit;
  const mounted = unit.spec.mounted;
  unit.advancing = false;
  unit.raidCooldown -= dt * (1 + .35 * signal);
  unit.recovery -= dt;
  if (unit.sheltered) {
    if (unit.exitTime > 0) {
      unit.exitTime = Math.max(0, unit.exitTime - dt);
      if (unit.exitTime === 0) unit.sheltered = false;
    }
    return;
  }
  if (unit.order === "retreat") {
    unit.progress = Math.min(routeLength, unit.progress + (mounted ? 270 : 185) * dt);
    if (unit.progress >= routeLength) returnToCourtyard(unit);
    return;
  }
  if (unit.sortie) {
    const sortie = unit.sortie;
    const speed = mounted ? 325 : 235;
    if (!sortie.returning) {
      const target = sortie.target;
      sortie.progress = Math.max(target.progress, sortie.progress - speed * dt);
      if (target.hp <= 0 || target.routed || target.progress + 15 >= sortie.progress) {
        if (target.hp > 0 && !target.routed) {
          unit.swing = swingDuration;
          contact(unit);
          dealSquadDamage(unit, target, unit.spec.sortieDamage, true);
          showHit(target.x, target.y - 16, "#f5d29a");
        }
        sortie.returning = true;
      }
    } else {
      sortie.progress += speed * dt;
      if (sortie.progress >= unit.progress) {
        unit.sortie = null;
        unit.recovery = .65;
      }
    }
    return;
  }
  unit.cooldown -= dt;
  const targets = state.enemies.filter(enemy => enemy.hp > 0 && !enemy.routed &&
    Math.abs(enemy.progress - unit.progress) <= (unit.spec.range || 34));
  const target = (unit.spec.range && targets.find(enemy => enemy.spec.smoke)) || targets[0];
  const guardPoint = lines.at(-1).progress - 10 + Math.floor((slot.number - 1) / 3) * 25 + (unit.spec.range ? 43 : 0);
  const destination = unit.order === "guard" ? guardPoint : segments[1].start;
  if (unit.order === "guard" && unit.progress <= destination) unit.order = "hold";
  if (!target) {
    if (unit.order !== "hold" && unit.progress > destination) {
      unit.progress = Math.max(destination, unit.progress - (mounted ? 156 : advanceSpeed) * dt);
      unit.advancing = true;
      if (mounted && unit.order === "attack") unit.advanceCharge = Math.min(chargeThreshold, (unit.advanceCharge || 0) + dt);
    } else {
      unit.advanceCharge = 0;
    }
    return;
  }
  const chargeDamage = mounted && unit.advanceCharge >= chargeThreshold ? 39 : 0;
  unit.advanceCharge = 0;
  contact(unit);
  if (!unit.spec.range) contact(target);
  if (unit.cooldown > 0 || unit.recovery > 0) return;
  if (unit.spec.range) {
    const [x, y] = squadMapPoint(slot);
    const damage = unit.spec.damage * (Math.abs(target.progress - unit.progress) <= 34 ? .45 : 1);
    unit.swing = swingDuration;
    fireShot({ x, y: y - 13 }, () => [target.x, target.y - 14], "arrow", "#ffe4a9", (hitX, hitY) => {
      if (target.hp <= 0) return;
      dealSquadDamage(unit, target, damage, false, true);
      showHit(hitX, hitY, "#ffe4a9");
    });
  } else {
    scheduleStrike(unit, () => {
      if (!canEngage(unit) || target.hp <= 0 || target.routed || Math.abs(target.progress - unit.progress) > 34) return;
      dealSquadDamage(unit, target, unit.spec.damage + chargeDamage);
      showHit(target.x, target.y - 14, "#f3e8ba", chargeDamage ? 24 : 0);
    });
  }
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
  const piercing = cardActive("bolts");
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
        stopEnemyCharge(victim);
      } else if (unit.id === "rune") victim.broken = 5;
      const guarded = unit.id === "crossbow" && !piercing ? victim.spec.arrowGuard || 0 : 0;
      const smoke = hasEnemySupport(victim, "smoke", 75, true) ? .6 : 1;
      hurtEnemy(victim, power * (index === 0 ? 1 : .72) * (1 - guarded) * smoke, piercing);
    }
    showHit(x, y, unit.spec.color, type === "stone" ? 32 : 0);
  });
}

function wagonLoadTime(unit) {
  return unit.spec.mounted ? mountedLoadTime : loadTime;
}

function updateWagon(dt, defenders) {
  if (state.battleOver) return;
  const guards = defenders.filter(({ unit }) => canEngage(unit) && !unit.advancing && Math.abs(unit.progress - lines[0].progress) <= 38);
  const guard = guards.find(({ unit }) => unit.spec.mounted)?.unit || guards[0]?.unit;
  if (state.wagonGuard !== guard) {
    state.wagonGuard = guard;
    state.wagonTime = 0;
  }
  if (!guard) return;
  state.wagonTime += dt;
  const duration = wagonLoadTime(guard);
  if (state.wagonTime >= duration) {
    state.wagonTime -= duration;
    guard.cargo += loadValue;
  }
}

function stopEnemyCharge(enemy) {
  if (enemy.id === "marshal" && enemy.spec.mounted && enemy.charge >= chargeThreshold) {
    enemy.spec = marshalOnFoot;
    enemy.cooldown = Math.max(enemy.cooldown, .8);
    showHit(enemy.x, enemy.y - 16, "#ffdb91", 24);
  }
  enemy.charge = 0;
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

function hasEnemySupport(enemy, ability, range, includeSelf = false) {
  return state.enemies.some(ally => (includeSelf || ally !== enemy) && ally.spec[ability] && ally.hp > 0 && !ally.routed &&
    Math.abs(ally.progress - enemy.progress) <= range);
}

function enemyAttack(enemy, defending, screened, defenders) {
  const unit = defending.unit;
  const amount = enemy.spec.damage * (screened ? .4 : 1);
  const apply = (x, y) => {
    if (unit.hp <= 0 || unit.sheltered) return;
    hurtSquad(unit, amount);
    if (unit.hp > 0 && enemy.spec.moraleDamage) {
      const loss = enemy.spec.moraleDamage * (hasBanner(unit, defenders) ? .5 : 1);
      unit.morale = Math.max(0, unit.morale - loss);
    }
    showHit(x, y, "#ffbf8f");
  };
  enemy.cooldown = .91 * attackTempo * (hasEnemySupport(enemy, "drums", 100) ? .75 : 1);
  if (enemy.spec.range) {
    enemy.swing = swingDuration;
    fireShot({ x: enemy.x, y: enemy.y - 18 }, () => {
      const [x, y] = squadMapPoint(defending);
      return [x, y - 12];
    }, "arrow", "#afd5ee", apply, true);
  } else {
    scheduleStrike(enemy, () => {
      if (enemy.hp <= 0 || enemy.routed || !canEngage(unit) || Math.abs(unit.progress - enemy.progress) > 34) return;
      const [x, y] = squadMapPoint(defending);
      apply(x, y - 12);
    });
  }
}

function attackWall(enemy) {
  contact(enemy);
  if (enemy.cooldown > 0) return;
  enemy.cooldown = siegeInterval * (hasEnemySupport(enemy, "drums", 100) ? .75 : 1);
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
    enemy.moving = false;
    if (animateUnit(enemy, dt)) {
      enemy.routed = true;
      enemy.sieging = false;
      enemy.charge = 0;
      showHit(enemy.x, enemy.y - 21, "#e6c183");
    }
    if (enemy.routed) {
      enemy.moving = true;
      enemy.progress = Math.max(0, enemy.progress - enemy.spec.speed * 1.6 * dt);
      positionEnemy(enemy);
      continue;
    }
    enemy.slowed -= dt;
    enemy.broken -= dt;
    enemy.cooldown -= dt;
    const inTar = enemy.progress >= coverStart && cardActive("tar");
    if (inTar) stopEnemyCharge(enemy);
    const { spec } = enemy;
    if (spec.heal) healAlly(enemy, dt);
    if (enemy.sieging) {
      attackWall(enemy);
      head[enemy.lane] = enemy.progress;
      continue;
    }
    const reach = spec.range || 28;
    const nearby = defenders.filter(({ unit }) =>
      canEngage(unit) && unit.progress - enemy.progress <= reach && unit.progress - enemy.progress >= -13)
      .sort((a, b) => a.unit.progress - b.unit.progress);
    const defending = (spec.range ? nearby.find(slot => slot.unit.id !== "shield") : nearby.find(slot => slot.unit.id === "shield")) || nearby[0];
    if (defending) {
      const unit = defending.unit;
      contact(enemy);
      contact(unit);
      if (spec.chargeDamage && enemy.charge >= chargeThreshold) {
        const pikes = nearby.find(({ unit }) => unit.id === "pike" && unit.recovery <= 0 && (!spec.mounted || unit.order === "hold"));
        if (pikes) {
          pikes.unit.swing = swingDuration;
          contact(pikes.unit);
          stopEnemyCharge(enemy);
          dealSquadDamage(pikes.unit, enemy, spec.mounted ? 55 : 31, true);
          showHit(enemy.x, enemy.y - 12, "#fff2b0");
        } else {
          hurtSquad(unit, spec.chargeDamage);
        }
      }
      enemy.charge = 0;
      if (enemy.hp > 0 && enemy.cooldown <= 0 && unit.hp > 0) {
        const screened = spec.range && nearby.some(slot => slot !== defending && slot.unit.id === "shield" &&
          Math.abs(slot.unit.progress - unit.progress) <= 45 && slot.unit.recovery <= 0);
        enemyAttack(enemy, defending, screened, defenders);
      }
    } else {
      const speed = spec.speed * (enemy.slowed > 0 ? .48 : inTar ? .55 : 1) * (1 + Math.min(1, enemy.charge) * .55);
      const limit = head[enemy.lane] === -Infinity ? routeLength : head[enemy.lane] - 18;
      enemy.charge = spec.chargeDamage && !inTar && enemy.slowed <= 0 && limit > enemy.progress + 1 ? Math.min(1, enemy.charge + dt) : 0;
      enemy.moving = limit > enemy.progress && enemy.progress < routeLength;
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
  if (state.preparedCards.length && state.enemies.some(enemy => enemy.hp > 0 && !enemy.routed && enemy.progress >= coverStart)) {
    for (const id of state.preparedCards) startBattleCard(id);
    state.preparedCards = [];
  }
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
  const acting = slots.filter(slot => slot.unit && (!slot.courtyard || slot.unit.hp > 0));
  for (const slot of acting) {
    if (slot.courtyard) {
      if (animateUnit(slot.unit, dt, hasBanner(slot.unit, defenders))) routSquad(slot);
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
    if (!wagonCargo() && !defenders.some(slot => slot.unit?.order === "retreat")) {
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
  const leader = enemy.id === "boss" || enemy.id === "marshal";
  const scale = (leader ? 1.02 : .77) * battlefieldArtScale;
  const charging = spec.mounted && enemy.charge >= chargeThreshold;
  if (spec.smoke && !enemy.routed) {
    ellipse(ctx, "#554b6870", x + 6, y + 3, 38, 19);
    ellipse(ctx, "#80738967", x - 11, y - 9, 31, 14);
  }
  const formation = enemy.id === "marshal" && !spec.mounted ? "marshalFoot" : enemy.id;
  paintFormation(ctx, formation, x, y, scale, enemy.routed ? 1 : -1, enemy.moving ? enemy.progress / 12 : 0,
    enemy.slowed > 0 || (enemy.progress >= coverStart && cardActive("tar")), charging ? .48 : swingPose(enemy), (enemy.hit || 0) / .2);
  if (enemy.hp === spec.hp && enemy.morale >= 100 && !leader && !charging) return;
  const width = 34 * scale;
  const barY = y - (spec.mounted ? 42 : 32) * scale;
  ctx.fillStyle = "#322320";
  ctx.fillRect(x - width / 2, barY, width, 7);
  ctx.fillStyle = enemy.broken > 0 ? "#e7acde" : "#ed947a";
  ctx.fillRect(x - width / 2, barY, width * enemy.hp / spec.hp, 3);
  ctx.fillStyle = enemy.morale < moraleLimit ? "#f69666" : "#d8b96b";
  ctx.fillRect(x - width / 2, barY + 4, width * enemy.morale / 100, 2);
  if (enemy.routed || charging) {
    ctx.font = "bold 16px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(charging ? "!" : "↗", x, barY - 2);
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
    if (!slot.courtyard) {
      actors.push({ y: slot.y, paint: () => paintTower(ctx, unit.id, slot.x, slot.y + 8, battlefieldArtScale, unit.aim, (unit.recoil || 0) / recoilDuration) });
      continue;
    }
    if (unit.hp <= 0) continue;
    const [x, centerY] = squadMapPoint(slot);
    if (unit.exitTime > 0 || unit.advancing || unit.order === "retreat" || unit.sortie) placeSquadButton(slot);
    const y = centerY + 14;
    const facing = unit.order === "retreat" || unit.sortie?.returning ? -1 : 1;
    const motion = unit.sheltered ? unit.exitTime * 16
      : unit.advancing || unit.order === "retreat" || unit.sortie ? (unit.sortie?.progress ?? unit.progress) / 10 : 0;
    const scale = (unit.spec.mounted ? .93 : unit.sheltered ? .98 : 1.13) * battlefieldArtScale;
    actors.push({ y, paint: () => paintFormation(ctx, unit.id, x, y, scale, facing,
      motion, false, swingPose(unit), (unit.hit || 0) / .2) });
  }
  actors.sort((a, b) => a.y - b.y);
  for (const actor of actors) actor.paint();
}

function draw() {
  ctx.drawImage(terrain, 0, 0);
  drawCover(ctx, units[state.selected]?.kind === "tower" || Boolean(state.orderSlot && !state.orderSlot.courtyard));
  ctx.drawImage(citadelLayer, 0, 0);
  if (state.hasDonjon) paintDonjon(ctx, ...donjonPoint, .58);
  if (state.wagonGuard && !state.battleOver) {
    const { x, y } = lines[0];
    const barY = y - wagonLift + 20;
    ctx.fillStyle = "#252317";
    ctx.fillRect(x - 22, barY, 44, 4);
    ctx.fillStyle = "#eac67c";
    ctx.fillRect(x - 22, barY, 44 * state.wagonTime / wagonLoadTime(state.wagonGuard), 4);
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
    g.drawImage(citadelLayer, x, y, width, height, (portrait.width - width * scale) / 2, 2, width * scale, 100);
  } else if (id === "wagon") {
    const { x, y } = lines[0];
    g.drawImage(terrain, x - 66, y - wagonLift - 33, 102, 68, 12, 12, 120, 80);
  } else if (id === "donjon") {
    paintDonjon(g, 71, 93, .81);
  } else if (formations[id]) {
    const scale = formations[id].horse ? 1.8 : id === "boss" ? 2 : formations[id].twoColumns ? 1.82 : 2.15;
    paintFormation(g, id, 72, 66, scale, enemies[id] ? -1 : 1);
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
    ["Постройки", [["wagon", { name: "Обоз" }], ["citadel", { name: "Цитадель" }], ["donjon", donjon]]]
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
      const name = document.createElement("strong");
      name.textContent = spec.name;
      label.append(name);
      if (spec.detail) {
        const description = document.createElement("small");
        description.textContent = spec.detail;
        label.append(description);
      }
      tile.append(picture, label);
      grid.append(tile);
    }
    section.append(heading, grid);
    ui["gallery-content"].append(section);
  }
}

function addSlot(x, y, number, courtyard = null) {
  const button = document.createElement("button");
  button.className = courtyard ? "slot squad" : "slot tower";
  button.style.left = (x / canvas.width * 100) + "%";
  button.style.top = (y / canvas.height * 100) + "%";
  const bar = document.createElement("span");
  bar.className = "slot-health";
  button.append(document.createElement("span"), bar);
  const slot = { x, y, number, button, courtyard };
  button.addEventListener("click", () => clickSlot(slot));
  ui.slots.append(button);
  slots.push(slot);
}

for (const [index, [x, y]] of towerPositions.entries()) addSlot(x, y, index + 1);
for (const [index, point] of courtyardPositions.entries()) addSlot(...point, index + 1, point);
ui.map.querySelector(".courtyard").style.left = (courtyardPositions[0][0] + 24) / canvas.width * 100 + "%";
ui["donjon-label"].style.left = Math.max(40, donjonPoint[0]) / canvas.width * 100 + "%";
ui["donjon-label"].style.top = (donjonPoint[1] - 74) / canvas.height * 100 + "%";
for (const line of lines) {
  const label = document.createElement("div");
  label.className = line.index === 0 ? "map-label line-label wagon" : "map-label line-label";
  label.textContent = line.name;
  const [x, y] = line === lines.at(-1) ? [gatePoint[0] + 42, gatePoint[1] + 54] : [line.x, line.y + 55];
  label.style.left = x / canvas.width * 100 + "%";
  label.style.top = y / canvas.height * 100 + "%";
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
const donjonButton = makeCard(donjon, donjon.price, artPortrait("donjon"));
donjonButton.addEventListener("click", () => {
  if (state.phase !== "ready" || state.hasDonjon || state.gold < donjon.price) return;
  state.gold -= donjon.price;
  state.hasDonjon = true;
  state.message = "";
  refresh();
});
ui.catalog.append(donjonButton);
for (const [kind, id] of catalogTabs) {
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
ui.attack.addEventListener("click", () => giveOrder("attack"));
ui.hold.addEventListener("click", () => giveOrder("hold"));
ui.retreat.addEventListener("click", () => giveOrder("retreat"));
ui.raid.addEventListener("click", startSortie);
ui.repair.addEventListener("click", clickRepair);
ui.launch.addEventListener("click", launch);
ui.reset.addEventListener("click", reset);
ui["show-hand"].addEventListener("click", openHand);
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
