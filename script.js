"use strict";

// the three classes we need
class Item {
  constructor(name) { this.name = name; }
}

class Scene {
  constructor(title, text, choices, item, ending) {
    this.title = title;
    this.text = text;
    this.choices = choices;
    this.item = item || "";
    this.ending = ending || null;
  }
}

class Game {
  constructor() {
    this.scene = "start";
    this.inventory = [];
    this.clues = [];
    this.journal = [];
    this.health = 3;
    this.riddleSolved = false;
    this.riddleSeconds = null;
  }
}

const items = {
  key: new Item("Runed Key"),
  shard: new Item("Starlight Shard")
};

// every room, and what the buttons do
// needs = you must be carrying it, flag = you must have done the thing
const scenes = {
  start: new Scene("Whispering Crossroads",
    ["You stand at a crossroads in a ruined kingdom.", "One road is wet. One is dark. One is guarded.", "Pick a road."],
    [
      { label: "Go to the Sunken Marsh", next: "marsh" },
      { label: "Search the Ruined Keep", next: "keep" },
      { label: "Climb the Obsidian Ridge", next: "ridge" }
    ]),

  marsh: new Scene("Sunken Marsh",
    ["Blue lights float over black water.", "A shrine sits on dry stone. The mud is deep.", "Follow the lights or wade in."],
    [
      { label: "Follow the lights to the shrine", next: "shrine" },
      { label: "Wade into the deep mud", next: "death" }
    ]),

  shrine: new Scene("Shrine of Wisps",
    ["The lights become a Starlight Shard in your hand.", "A tunnel and a bridge leave the shrine.", "Choose one."],
    [
      { label: "Take the tunnel", next: "tunnel" },
      { label: "Climb to the bridge", next: "bridge" }
    ], "shard"),

  tunnel: new Scene("Old Tunnel",
    ["The tunnel is low and dark.", "A warded door waits at the end.", "Open it."],
    [{ label: "Open the door", next: "crypt" }]),

  keep: new Scene("Ruined Keep",
    ["A sleeping knight holds a Runed Key. You take it.", "Steps lead down. A black ridge rises behind.", "Choose a way."],
    [
      { label: "Go down to the crypt", next: "crypt" },
      { label: "Climb the ridge", next: "ridge" }
    ], "key"),

  crypt: new Scene("Forgotten Crypt",
    ["An iron door has a spiral lock.", "Your Runed Key fits. Forcing it hurts.", "Something huge sleeps behind it."],
    [
      { label: "Unlock the door with the Runed Key", next: "vault", needs: "key" },
      { label: "Force the lock", next: "death" }
    ]),

  ridge: new Scene("Obsidian Ridge",
    ["A gargoyle blocks the pass.", "Riddle: what disappears when you say its name?", "Answer before the timer ends."],
    [
      { label: "Cross the bridge", next: "bridge", flag: "riddleSolved" },
      { label: "Attack the gargoyle", next: "death" }
    ]),

  bridge: new Scene("Shattered Bridge",
    ["The bridge ends over a dark gulf.", "The vault is across. A blue glow is below.", "Choose a way."],
    [
      { label: "Jump to the vault", next: "vault" },
      { label: "Climb down to the rift", next: "rift" }
    ]),

  vault: new Scene("Vault Antechamber",
    ["A drake sleeps on a pile of gold.", "A necklace lies by its nose.", "Sneak past, or grab it?"],
    [
      { label: "Tiptoe past the drake", next: "treasure" },
      { label: "Grab the necklace", next: "death" }
    ]),

  rift: new Scene("Astral Rift",
    ["The sky is torn open. A strange sea waits.", "Your Starlight Shard glows.", "Cross safely, or jump?"],
    [
      { label: "Cross with the Starlight Shard", next: "new_world", needs: "shard" },
      { label: "Jump through without a light", next: "death" }
    ]),

  treasure: new Scene("You found the treasure!",
    ["You slip past the drake.", "You leave with gold.", "You win."],
    [], null, { text: "You win! Treasure found.", variant: "treasure" }),

  new_world: new Scene("You found a new world!",
    ["The shard lights the way through the tear.", "You land under three moons.", "You win."],
    [], null, { text: "You win! New world found.", variant: "new-world" }),

  death: new Scene("Game over",
    ["The ruins keep travelers.", "This road ends here.", "Try again."],
    [], null, { text: "Game over. Try again.", variant: "game-over" })
};

const imageAssets = {
  castle: { filename: "scene.jpg", alt: "A medieval castle sits on a wooded hill beneath a cloudy sky." },
  marsh: { filename: "marsh-landscape.jpg", alt: "Bare marsh shrubs and trees recede into dense morning fog above still water." },
  passage: { filename: "stone-passage.jpg", alt: "A vaulted stone cellar in Chillon Castle, with exposed rock walls and a row of arches." },
  cliffs: { filename: "rocky-cliffs.jpg", alt: "A rugged basalt sea cliff rises above the water, with dark caves at its base." }
};

const sceneImages = {
  start: imageAssets.castle,
  marsh: imageAssets.marsh,
  shrine: imageAssets.marsh,
  tunnel: imageAssets.passage,
  keep: imageAssets.castle,
  crypt: imageAssets.passage,
  ridge: imageAssets.cliffs,
  bridge: imageAssets.cliffs,
  vault: imageAssets.passage,
  rift: imageAssets.cliffs,
  treasure: imageAssets.passage,
  new_world: imageAssets.cliffs,
  death: imageAssets.passage
};

const sceneHints = {
  start: "Three roads leave the crossroads. Each leads to a different route through the ruins.",
  marsh: "Follow the blue lights to the shrine. Wading into the deep mud ends the journey.",
  shrine: "The Starlight Shard can light the way through the rift. The tunnel and bridge lead elsewhere.",
  tunnel: "The warded door leads onward through the crypt.",
  keep: "The sleeping knight carries a Runed Key. The steps lead down toward the crypt.",
  crypt: "The Runed Key opens the iron door safely. Forcing the lock is dangerous.",
  ridge: "Answer the gargoyle's riddle before the timer runs out. Wrong answers cost health.",
  bridge: "The vault is across the bridge. Climbing down reaches the rift below.",
  vault: "The drake guards the necklace. Sneaking past it is the safer path.",
  rift: "The Starlight Shard lights a safe crossing. Without it, the rift is dangerous.",
  treasure: "You slipped past the drake and left with the gold. Start over to explore another path.",
  new_world: "The shard carried you through the rift to a new world beneath three moons.",
  death: "This journey has ended. Choose Start over to begin again."
};

// grab the bits of the page we touch
function byId(id) { return document.getElementById(id); }
const title = byId("scene-title");
const image = byId("story-image");
const hint = byId("hint");
const p1 = byId("paragraph1");
const p2 = byId("paragraph2");
const p3 = byId("paragraph3");
const note = byId("note");
const choices = byId("choices");
const choiceButtons = [
  byId("story-choice-1"),
  byId("story-choice-2"),
  byId("story-choice-3")
];
const ending = byId("ending");
const inventoryList = byId("inventory");
const journal = byId("journal");
const clueList = byId("clues");
const healthSpan = byId("health");
const timerSpan = byId("timer");
const riddleForm = byId("riddle-form");
const riddleInput = byId("riddle-answer");
const riddleFeedback = byId("riddle-feedback");
const saveStatus = byId("save-status");

let game = new Game();
let timerId = null;
let noteTimeout = null;
const MANUAL_SAVE_KEY = "ashvault-save";
const CHECKPOINT_SAVE_KEY = "ashvault-checkpoint";

// a little creak when you pick something up
function playSound() {
  try {
    const sound = new Audio("assets/creak.wav");
    sound.volume = 0.3;
    sound.play().catch(function () { note.textContent = "No sound here."; });
  } catch (error) {
    note.textContent = "No sound here.";
  }
}

// picture swap, filename in
function setImage(filename, alt) {
  image.src = "assets/" + filename;
  image.alt = alt;
}

// into the bag, but only once
function addItem(id) {
  if (game.inventory.includes(id)) return;
  game.inventory.push(id);
  const li = document.createElement("li");
  li.textContent = items[id].name;
  inventoryList.appendChild(li);
  playSound();
}

// bag, redrawn
function renderInventory() {
  inventoryList.replaceChildren();
  for (const id of game.inventory) {
    const li = document.createElement("li");
    li.textContent = items[id].name;
    inventoryList.appendChild(li);
  }
}

// one more line in the journal
function addJournal(text) {
  game.journal.push(text);
  renderJournalEntry(text);
}

function renderJournalEntry(text) {
  const p = document.createElement("p");
  p.textContent = text;
  journal.appendChild(p);
}

// remember it if we have not already
function addClue(text) {
  if (!game.clues.includes(text)) game.clues.push(text);
}

// dump everything we found
function showClues() {
  clueList.replaceChildren();
  for (let i = 0; i < game.clues.length; i++) {
    const p = document.createElement("p");
    p.textContent = game.clues[i];
    clueList.appendChild(p);
  }
}

function updateHealth() {
  healthSpan.textContent = String(game.health);
}

// show it or hide it
function setHint(show) {
  hint.textContent = sceneHints[game.scene] || "Explore the scene and choose a path.";
  hint.style.display = show ? "block" : "none";
}

// tidy up before the next room
function clearExtras() {
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }
  if (noteTimeout !== null) {
    clearTimeout(noteTimeout);
    noteTimeout = null;
  }
  timerSpan.textContent = "-";
  note.textContent = "";
  riddleForm.classList.add("hide");
  riddleFeedback.textContent = "";
  setHint(false);
}

// Keep the remaining time in the saved game state.
function startTimer(seconds) {
  let left = seconds;
  game.riddleSeconds = left;
  timerSpan.textContent = String(left);
  if (left <= 0) {
    enterScene("death");
    return;
  }
  timerId = setInterval(function () {
    left = left - 1;
    game.riddleSeconds = left;
    timerSpan.textContent = String(left);
    if (left <= 0) {
      clearInterval(timerId);
      timerId = null;
      enterScene("death");
    }
  }, 1000);
}

// buttons for wherever we are
function renderChoices(scene) {
  const available = scene.ending ? [] : scene.choices.filter(function (choice) {
    if (choice.needs && !game.inventory.includes(choice.needs)) return false;
    if (choice.flag && !game[choice.flag]) return false;
    return true;
  });

  choiceButtons.forEach(function (button, index) {
    const choice = available[index];
    button.hidden = !choice;
    if (!choice) {
      button.textContent = "";
      delete button.dataset.next;
      return;
    }
    button.textContent = choice.label;
    button.dataset.next = choice.next;
  });
}

choiceButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    if (button.hidden || !button.dataset.next) return;
    enterScene(button.dataset.next);
  });
});

// Manual saves stay separate from automatic scene checkpoints.
function saveGame(quiet) {
  try {
    localStorage.setItem(MANUAL_SAVE_KEY, JSON.stringify(game));
    if (!quiet) saveStatus.textContent = "Saved.";
  } catch (error) {
    saveStatus.textContent = "Could not save.";
  }
}

function saveCheckpoint() {
  try {
    localStorage.setItem(CHECKPOINT_SAVE_KEY, JSON.stringify(game));
  } catch (error) {
    // Checkpoints are automatic; keep gameplay moving if storage is unavailable.
  }
}

function stringList(value, field, fallback) {
  if (value === undefined && fallback) return [];
  if (!Array.isArray(value) || !value.every(function (entry) { return typeof entry === "string"; })) {
    throw new Error("Invalid " + field + " in save.");
  }
  return value.slice();
}

// Validate the whole snapshot before replacing the live game.
function parseSavedGame(raw) {
  const saved = JSON.parse(raw);
  if (!saved || typeof saved !== "object" || Array.isArray(saved)) {
    throw new Error("Invalid save data.");
  }

  const has = function (object, key) { return Object.prototype.hasOwnProperty.call(object, key); };
  if (typeof saved.scene !== "string" || !has(scenes, saved.scene)) {
    throw new Error("Invalid scene in save.");
  }
  if (!Number.isInteger(saved.health) || saved.health < 0 || saved.health > 3) {
    throw new Error("Invalid health in save.");
  }
  if (saved.inventory !== undefined && !Array.isArray(saved.inventory)) {
    throw new Error("Invalid inventory in save.");
  }
  const inventory = saved.inventory === undefined ? [] : saved.inventory.slice();
  if (!inventory.every(function (id) { return typeof id === "string" && has(items, id); }) ||
      new Set(inventory).size !== inventory.length) {
    throw new Error("Invalid inventory in save.");
  }

  const clues = stringList(saved.clues, "clues", true);
  const journalLines = stringList(saved.journal, "journal", true);
  if (saved.riddleSolved !== undefined && typeof saved.riddleSolved !== "boolean") {
    throw new Error("Invalid riddle flag in save.");
  }
  const riddleSolved = saved.riddleSolved === undefined ? false : saved.riddleSolved;
  let riddleSeconds = saved.riddleSeconds;
  if (riddleSeconds === undefined ||
      (riddleSeconds === null && saved.scene === "ridge" && !riddleSolved)) {
    riddleSeconds = saved.scene === "ridge" && !riddleSolved ? 30 : null;
  }
  if (riddleSeconds !== null && (!Number.isInteger(riddleSeconds) || riddleSeconds < 0 || riddleSeconds > 30)) {
    throw new Error("Invalid riddle timer in save.");
  }

  return Object.assign(new Game(), {
    scene: saved.scene,
    inventory: inventory,
    clues: Array.from(new Set(clues)),
    journal: journalLines,
    health: saved.health,
    riddleSolved: riddleSolved,
    riddleSeconds: saved.scene === "ridge" && !riddleSolved ? riddleSeconds : null
  });
}

// Restore a save without replaying scene-entry effects.
function loadGame() {
  let raw;
  let sourceKey;
  try {
    raw = localStorage.getItem(MANUAL_SAVE_KEY);
    sourceKey = MANUAL_SAVE_KEY;
    if (raw === null) {
      raw = localStorage.getItem(CHECKPOINT_SAVE_KEY);
      sourceKey = CHECKPOINT_SAVE_KEY;
    }
  } catch (error) {
    saveStatus.textContent = "Could not read saved game.";
    return;
  }
  if (raw === null) {
    saveStatus.textContent = "No save found.";
    return;
  }

  let restoredGame;
  try {
    restoredGame = parseSavedGame(raw);
  } catch (error) {
    saveStatus.textContent = "Saved game is invalid.";
    return;
  }

  game = restoredGame;
  clearExtras();
  renderInventory();
  renderJournal();
  clueList.replaceChildren();
  updateHealth();
  renderScene();
  if (game.scene === "ridge" && !game.riddleSolved) {
    startTimer(game.riddleSeconds);
  }
  saveStatus.textContent = sourceKey === MANUAL_SAVE_KEY ? "Loaded." : "Loaded checkpoint.";
}

function renderJournal() {
  journal.replaceChildren();
  game.journal.forEach(renderJournalEntry);
}

// Enter a room once, recording its visit and any scene-specific effects.
function enterScene(id, options) {
  const scene = scenes[id];
  if (!scene) {
    note.textContent = "That scene does not exist.";
    return;
  }

  if (choiceButtons.includes(document.activeElement)) {
    document.activeElement.blur();
  }
  clearExtras();
  game.scene = id;
  if (scene.item) addItem(scene.item);
  addClue(scene.title);
  addJournal("Went to " + scene.title);

  game.riddleSeconds = id === "ridge" && !game.riddleSolved ? 30 : null;
  renderScene();
  if (id === "ridge" && !game.riddleSolved) startTimer(game.riddleSeconds);
  if (id === "vault") {
    noteTimeout = setTimeout(function () {
      note.textContent = "The drake's eye opens a little.";
    }, 3000);
  }
  if (!options || options.saveCheckpoint !== false) saveCheckpoint();
}

// Paint the current room from state without changing the story state.
function renderScene() {
  const id = game.scene;
  const scene = scenes[id];
  if (!scene) {
    note.textContent = "That scene does not exist.";
    return;
  }

  title.textContent = scene.title;
  const imageInfo = sceneImages[id];
  setImage(imageInfo.filename, imageInfo.alt);
  p1.textContent = scene.text[0];
  p2.textContent = scene.text[1];
  p3.textContent = scene.text[2];

  if (scene.ending) {
    ending.textContent = scene.ending.text;
    ending.className = "ending ending--" + scene.ending.variant;
  } else {
    ending.textContent = "";
    ending.className = "ending";
  }

  renderChoices(scene);

  if (id === "ridge" && !game.riddleSolved) {
    riddleForm.classList.remove("hide");
  }
}

// is that the magic word?
riddleForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const answer = riddleInput.value.trim();
  if (!/^[a-z]{3,10}$/i.test(answer)) {
    riddleFeedback.textContent = "Use 3 to 10 letters only.";
    return;
  }
  if (answer.toLowerCase() === "silence") {
    game.riddleSolved = true;
    game.riddleSeconds = null;
    riddleFeedback.textContent = "Correct! The gargoyle lets you pass.";
    riddleForm.classList.add("hide");
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
    timerSpan.textContent = "done";
    renderChoices(scenes.ridge);
    addJournal("Solved the gargoyle's riddle.");
    playSound();
    saveCheckpoint();
  } else {
    game.health = game.health - 1;
    updateHealth();
    riddleFeedback.textContent = "Wrong. Health is now " + game.health + ".";
    if (game.health <= 0) enterScene("death");
    else saveCheckpoint();
  }
  riddleInput.value = "";
});

image.addEventListener("mouseover", function () { setHint(true); });
image.addEventListener("mouseout", function () { setHint(false); });

// arrows pick a button, h hints, escape hides
document.addEventListener("keydown", function (event) {
  if (event.target.tagName === "INPUT") return;
  const buttons = choices.querySelectorAll("button");
  const visibleButtons = Array.from(buttons).filter(function (button) {
    return !button.hidden;
  });
  if (event.key === "ArrowDown" && visibleButtons.length) {
    event.preventDefault();
    visibleButtons[0].focus();
  } else if (event.key.toLowerCase() === "h") {
    setHint(true);
  } else if (event.key === "Escape") {
    setHint(false);
  }
});

byId("review").addEventListener("click", showClues);
byId("save").addEventListener("click", function () { saveGame(false); });
byId("load").addEventListener("click", loadGame);
byId("restart").addEventListener("click", function () {
  game = new Game();
  inventoryList.replaceChildren();
  journal.replaceChildren();
  clueList.replaceChildren();
  saveStatus.textContent = "";
  addJournal("A new journey begins.");
  updateHealth();
  enterScene("start");
});

// leave a crumb so we know you came by
function markVisit() {
  try {
    if (document.cookie.includes("ashvault_visited=1")) {
      saveStatus.textContent = "Welcome back.";
    }
    document.cookie = "ashvault_visited=1; Max-Age=31536000; SameSite=Lax";
  } catch (error) {
    saveStatus.textContent = "Cookies are not available.";
  }
}

markVisit();
updateHealth();
enterScene("start", { saveCheckpoint: false });
