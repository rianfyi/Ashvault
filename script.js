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
    [], null, { text: "You win! Treasure found.", color: "#b8860b" }),

  new_world: new Scene("You found a new world!",
    ["The shard lights the way through the tear.", "You land under three moons.", "You win."],
    [], null, { text: "You win! New world found.", color: "#1e5f99" }),

  death: new Scene("Game over",
    ["The ruins keep travelers.", "This road ends here.", "Try again."],
    [], null, { text: "Game over. Try again.", color: "#b22222" })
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
function setImage(filename) {
  image.src = "assets/" + filename;
  image.alt = "An old castle in the ruins";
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
  hint.textContent = "You are at " + scenes[game.scene].title + ".";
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

// tick, tick, tick
function startTimer() {
  let left = 30;
  timerSpan.textContent = String(left);
  timerId = setInterval(function () {
    left = left - 1;
    timerSpan.textContent = String(left);
    if (left <= 0) {
      clearInterval(timerId);
      timerId = null;
      showScene("death");
    }
  }, 1000);
}

// buttons for wherever we are
function renderChoices(scene) {
  choices.replaceChildren();
  if (scene.ending) return;
  scene.choices.forEach(function (choice) {
    if (choice.needs && !game.inventory.includes(choice.needs)) return;
    if (choice.flag && !game[choice.flag]) return;
    const button = document.createElement("button");
    button.textContent = choice.label;
    button.addEventListener("click", function () {
      showScene(choice.next);
    });
    choices.appendChild(button);
  });
}

// stash the game as JSON
function saveGame(quiet) {
  try {
    localStorage.setItem("ashvault-save", JSON.stringify(game));
    if (!quiet) saveStatus.textContent = "Saved.";
  } catch (error) {
    saveStatus.textContent = "Could not save.";
  }
}

// put it back again
function loadGame() {
  try {
    const raw = localStorage.getItem("ashvault-save");
    if (!raw) {
      saveStatus.textContent = "No save found.";
      return;
    }
    game = Object.assign(new Game(), JSON.parse(raw));
    renderInventory();
    journal.replaceChildren();
    clueList.replaceChildren();
    game.journal.forEach(function (line) { addJournal(line); });
    updateHealth();
    showScene(game.scene);
    saveStatus.textContent = "Loaded.";
  } catch (error) {
    saveStatus.textContent = "Could not load.";
  }
}

// paint one room on the page
function showScene(id) {
  const scene = scenes[id];
  if (!scene) {
    note.textContent = "That scene does not exist.";
    return;
  }

  clearExtras();
  game.scene = id;
  if (scene.item) addItem(scene.item);
  addClue(scene.title);
  addJournal("Went to " + scene.title);

  title.textContent = scene.title;
  setImage("scene.jpg");
  p1.textContent = scene.text[0];
  p2.textContent = scene.text[1];
  p3.textContent = scene.text[2];

  if (scene.ending) {
    ending.textContent = scene.ending.text;
    ending.style.color = scene.ending.color;
  } else {
    ending.textContent = "";
    ending.style.color = "";
  }

  renderChoices(scene);

  if (id === "ridge" && !game.riddleSolved) {
    riddleForm.classList.remove("hide");
    startTimer();
  }
  if (id === "vault") {
    noteTimeout = setTimeout(function () {
      note.textContent = "The drake's eye opens a little.";
    }, 3000);
  }
  saveGame(true);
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
    saveGame(true);
  } else {
    game.health = game.health - 1;
    updateHealth();
    riddleFeedback.textContent = "Wrong. Health is now " + game.health + ".";
    if (game.health <= 0) showScene("death");
    else saveGame(true);
  }
  riddleInput.value = "";
});

image.addEventListener("mouseover", function () { setHint(true); });
image.addEventListener("mouseout", function () { setHint(false); });

// arrows pick a button, h hints, escape hides
document.addEventListener("keydown", function (event) {
  if (event.target.tagName === "INPUT") return;
  const buttons = choices.querySelectorAll("button");
  if (event.key === "ArrowDown" && buttons.length) {
    event.preventDefault();
    buttons[0].focus();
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
  showScene("start");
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
showScene("start");
