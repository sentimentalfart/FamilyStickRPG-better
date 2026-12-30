"use strict";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const menu = document.getElementById("menu");
const hud = document.getElementById("hud");
const stats = document.getElementById("stats");
const dialog = document.getElementById("dialog");
const pad = document.getElementById("pad");

const state = { character: "Asher", day: 30, time: 480, energy: 100, intel: 0, strength: 0, money: 50, fun: 0, nails: 0, screws: 0, lumber: 0, build: 0, x: 450, y: 700 };
const keys = {};
const zones = [
  { name: "Home", x: 50, y: 50, w: 220, h: 160, color: "#2563eb" },
  { name: "Treehouse", x: 330, y: 50, w: 220, h: 160, color: "#92400e" },
  { name: "School", x: 610, y: 50, w: 220, h: 160, color: "#7c3aed" },
  { name: "Work", x: 50, y: 400, w: 220, h: 160, color: "#475569" },
  { name: "Store", x: 330, y: 400, w: 220, h: 160, color: "#ea580c" },
  { name: "Sports", x: 610, y: 400, w: 220, h: 160, color: "#2563eb" },
  { name: "Wilderness", x: 220, y: 700, w: 420, h: 160, color: "#166534" }
];

canvas.width = 900;
canvas.height = 900;

function open(title, text, choices) {
  document.getElementById("title").textContent = title;
  document.getElementById("text").textContent = text;
  const box = document.getElementById("choices");
  box.replaceChildren();
  choices.forEach(choice => {
    const button = document.createElement("button");
    button.textContent = choice[0];
    button.onclick = () => { dialog.hidden = true; choice[1](); };
    box.appendChild(button);
  });
  dialog.hidden = false;
  for (const key in keys) keys[key] = false;
}

function closeAction() {
  dialog.hidden = true;
  state.y += 12;
}

function minutes(amount) {
  state.time += amount;
  if (state.time >= 1440) {
    state.time %= 1440;
    state.day--;
  }
  update();
}

function gain(title, timeCost, energyCost, changes) {
  const funMultiplier = 1 + state.fun / 100;
  minutes(timeCost);
  state.energy = Math.max(0, state.energy - energyCost);
  let lines = [];
  for (const [key, value] of Object.entries(changes)) {
    const adjusted = key === "money" ? value : Math.floor(value * funMultiplier);
    state[key] += adjusted;
    lines.push(`${adjusted >= 0 ? "+" : ""}${key === "money" ? "$" : ""}${adjusted} ${key}`);
  }
  state.fun = Math.max(-100, Math.min(100, state.fun));
  state.energy = Math.min(100, state.energy);
  update();
  if (state.day <= 0) open("Game Over", "You ran out of days.", [["Restart", () => location.reload()]]);
  else open(title, lines.join("\n"), [["Continue", closeAction]]);
}

function update() {
  const h = Math.floor(state.time / 60) % 24;
  const m = state.time % 60;
  stats.textContent = `${state.character} | Day ${state.day} | ${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"} | Energy ${state.energy} | Fun ${state.fun}% | Intel ${state.intel} | Strength ${state.strength} | $${state.money} | N:${state.nails} S:${state.screws} L:${state.lumber} | Build ${state.build}/10`;
}

function interact() {
  if (!dialog.hidden) return;
  const zone = zones.find(z => state.x >= z.x && state.x <= z.x + z.w && state.y >= z.y && state.y <= z.y + z.h);
  if (!zone) return;

  if (zone.name === "Home") open("Home", "Rest, study, or recharge.", [
    ["Sleep", () => { state.time = (Math.floor(state.time / 1440) + 1) * 1440 + 420; state.time %= 1440; state.day--; state.energy = 100; state.fun = 0; update(); closeAction(); }],
    ["Play / Learn", () => gain("Home", 120, 15, { intel: 5, fun: 20 })],
    ["Leave", closeAction]
  ]);
  if (zone.name === "Treehouse") open("Treehouse", `Build progress: ${state.build}/10`, [
    ["Build", () => {
      if (state.build >= 10) {
        open("You win!", `The treehouse is finished with ${state.day} days left.`, [["Play again", () => location.reload()]]);
      } else if (state.nails >= 2 && state.screws >= 2 && state.lumber >= 1) {
        state.nails -= 2; state.screws -= 2; state.lumber--; state.build++;
        gain("Building", 120, 30, { strength: 10, fun: 10 });
      } else open("Missing materials", "You need 2 nails, 2 screws, and 1 lumber.", [["Continue", closeAction]]);
    }],
    ["Leave", closeAction]
  ]);
  if (zone.name === "School") open("School", "Study to improve intelligence.", [
    ["Study", () => gain("Studying", 180, 25, { intel: 15, fun: -5 })],
    ["Practice math", () => {
      const a = Math.floor(Math.random() * 10) + 1, b = Math.floor(Math.random() * 10) + 1;
      open("Math", `${a} + ${b} = ?`, [
        [`${a + b}`, () => gain("Correct!", 60, 5, { intel: 10, fun: 10 })],
        [`${a + b + 1}`, () => gain("Wrong!", 60, 5, { fun: -10 })]
      ]);
    }],
    ["Leave", closeAction]
  ]);
  if (zone.name === "Work") open("Dad's Work", "Complete a small job.", [
    ["Work", () => gain("Work complete", 120, 20, { money: 30, fun: -10 })],
    ["Leave", closeAction]
  ]);
  if (zone.name === "Store") open("Supply Store", `Money: $${state.money}`, [
    ["Buy nails $5", () => buy("nails", 5, 10)],
    ["Buy screws $5", () => buy("screws", 5, 10)],
    ["Buy lumber $10", () => buy("lumber", 10, 1)],
    ["Leave", closeAction]
  ]);
  if (zone.name === "Sports") open("Sports Complex", "Train strength.", [
    ["Basketball", () => gain("Basketball", 90, 20, { strength: 10, fun: 20 })],
    ["Leave", closeAction]
  ]);
  if (zone.name === "Wilderness") open("Wilderness", "A hike is tiring but rewarding.", [
    ["Hike", () => gain("Hike complete", 360, 50, { strength: 25, fun: 30 })],
    ["Leave", closeAction]
  ]);
}

function buy(item, cost, amount) {
  if (state.money < cost) open("Too expensive", `You need $${cost}.`, [["Continue", closeAction]]);
  else {
    state.money -= cost;
    state[item] += amount;
    update();
    open("Purchase complete", `Bought ${amount} ${item}.`, [["Continue", closeAction]]);
  }
}

function start(character) {
  state.character = character;
  menu.hidden = true;
  canvas.hidden = false;
  hud.hidden = false;
  pad.hidden = false;
  update();
  requestAnimationFrame(loop);
}

addEventListener("keydown", event => {
  const key = event.key.toLowerCase();
  keys[key] = true;
  if (key === "e") interact();
});
addEventListener("keyup", event => keys[event.key.toLowerCase()] = false);

for (const button of pad.querySelectorAll("button")) {
  const key = button.dataset.key;
  const down = event => { event.preventDefault(); keys[key] = true; if (key === "e") interact(); };
  const up = event => { event.preventDefault(); keys[key] = false; };
  button.addEventListener("touchstart", down);
  button.addEventListener("touchend", up);
  button.addEventListener("mousedown", down);
  button.addEventListener("mouseup", up);
}

function loop() {
  if (!dialog.hidden) { draw(); requestAnimationFrame(loop); return; }
  const speed = 5;
  if (keys.w) state.y -= speed;
  if (keys.s) state.y += speed;
  if (keys.a) state.x -= speed;
  if (keys.d) state.x += speed;
  state.x = Math.max(10, Math.min(canvas.width - 10, state.x));
  state.y = Math.max(10, Math.min(canvas.height - 10, state.y));
  draw();
  requestAnimationFrame(loop);
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const zone of zones) {
    ctx.fillStyle = zone.color;
    ctx.fillRect(zone.x, zone.y, zone.w, zone.h);
    ctx.fillStyle = "white";
    ctx.font = "24px system-ui";
    ctx.fillText(zone.name, zone.x + 12, zone.y + 32);
  }
  ctx.fillStyle = "white";
  ctx.beginPath();
  ctx.arc(state.x, state.y - 12, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = state.character === "Asher" ? "#3b82f6" : "#ef4444";
  ctx.fillRect(state.x - 10, state.y, 20, 28);
  ctx.fillStyle = "#111";
  ctx.font = "16px system-ui";
  ctx.fillText(state.character, state.x - 24, state.y - 30);
}
