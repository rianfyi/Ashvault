# Ashvault

Ashvault is a game you can play through a ruined fantasy world where your choices decide how the run ends. You can grab the treasure, step into a new world, or get killed.

## Team Members and Roles

| Name | Responsibility |
| --- | --- |
| Rian Atri | Story logic, inventory, state updates, and the flowchart |
| Adrian Jimenez-Molina | Layout, screens, styling, and visual design |

### Rian Atri

I handle the game state, branching logic, and the flowchart.

- I store the scenes, choices, and transitions in the story node object.
- I track the player's inventory so the Runed Key and Starlight Shard unlock extra choices.
- I wire up the click listeners that load each scene, update the health and timer, and reset the run.
- I draw the 13-scene flowchart and keep it matched to the code.

### Adrian Jimenez-Molina

Adrian handles the screens.

- He lays out the header, status bar, story card, choice buttons, and restart button.
- He sets the type, colors, and spacing so the text stays easy to read.
- He styles the ending badges so treasure, new world, and death screens look distinct.
- He tests every branch in the browser to make sure the buttons and states work.

## Application Overview

### The story

I start at the Whispering Crossroads on the border of a ruined kingdom with three ways in: the Sunken Marsh, the Ruined Keep, and the Obsidian Ridge. In the marsh, the blue lights lead to the Shrine of Wisps; from there, I can take the Old Tunnel or climb to the Shattered Bridge. The keep holds the Runed Key and stairs to the Forgotten Crypt. The ridge is guarded by a stone gargoyle that asks a riddle before it lets me cross to the bridge.

From the Shattered Bridge, I can jump to the Vault Antechamber, where an iron-scaled drake sleeps in front of the treasury, or climb down to the Astral Rift, where a tear in reality opens onto an uncharted sea. Some choices require an item: the Runed Key opens the crypt door, and the Starlight Shard lights the way through the rift. The Shrine-to-Old-Tunnel route reaches the crypt without the key; forcing its lock ends at the shared death scene.

Every run ends at one of three endings:
- **Found the Treasure:** I slip past the sleeping drake into the inner vault and escape with the hoard. I can reach the vault through the crypt with the Runed Key or from the Shattered Bridge.
- **Found a New World:** I cross the Astral Rift with the Starlight Shard and leave the ruins behind for a new realm.
- **Death:** The bog, gargoyle, crypt lock, drake, or unlit rift can all send me to the same Game Over scene. On the ridge, the timer can also run out, and wrong riddle answers cost health until it reaches zero.

### How a session plays

1. I open the page and land at the Whispering Crossroads with an empty inventory and three health.
2. I read the scene description and pick one of the story-choice buttons below it. At the ridge, I answer the gargoyle's riddle; the 30-second timer starts when I arrive.
3. Clicking a choice updates the scene title, story text, image, and available choice buttons.
4. Entering the Ruined Keep adds the Runed Key to my inventory. Reaching the Shrine of Wisps adds the Starlight Shard. Both appear in my bag below the story.
5. The Forgotten Crypt shows the Runed Key choice only if I have the key. At the Astral Rift, crossing with the Starlight Shard is available only if I have the shard. The riddle must be answered with “silence” to show the ridge crossing choice. Wrong answers reduce my health; zero health or an expired ridge timer sends me to Game Over.
6. When I reach an ending, the story choices clear and a color-coded ending message appears (gold for treasure, blue for new world, red for death).
7. I click Start over at any point to reset the run and return to the Crossroads.

### Rules and navigation

- **Single-screen flow:** One scene renders at a time. There is no back button; once I commit to a choice, I play out that branch.
- **Health and timer:** The header shows my health and the ridge timer. My inventory appears in the bag below the story.
- **Automatic pickups:** I do not click to loot items. Reaching a room that holds an item adds it to my inventory array right away, and duplicate pickups are blocked.
- **Gated choices:** The crypt door requires the Runed Key, the rift crossing requires the Starlight Shard, and the bridge beyond the gargoyle requires the correct riddle answer.
- **Shared death ending:** All death choices and ridge failures lead to one Game Over scene. Treasure and the new world each have their own ending scene.
- **Different route lengths:** The marsh-to-bog route takes two choices from the start. The new-world route takes five choices; other routes vary in length.
- **Reset:** Start over resets the game state, empties the inventory, clears the ending message, and returns to the Crossroads.

## Story Flowchart

The flowchart matches the 13 scene IDs in `script.js`: ten story scenes and three endings. Riddle answers and item checks gate transitions; they are not separate scenes.

```mermaid
flowchart TD
    start["Whispering Crossroads"] -->|Go to the Sunken Marsh| marsh["Sunken Marsh"]
    start -->|Search the Ruined Keep| keep["Ruined Keep (+Runed Key)"]
    start -->|Climb the Obsidian Ridge| ridge["Obsidian Ridge"]

    marsh -->|Follow the lights to the shrine| shrine["Shrine of Wisps (+Starlight Shard)"]
    marsh -->|Wade into the deep mud| death["Game Over"]
    shrine -->|Take the tunnel| tunnel["Old Tunnel"]
    shrine -->|Climb to the bridge| bridge["Shattered Bridge"]
    tunnel -->|Open the door| crypt["Forgotten Crypt"]

    keep -->|Go down to the crypt| crypt
    keep -->|Climb the ridge| ridge
    crypt -->|"Unlock the door (Runed Key required)"| vault["Vault Antechamber"]
    crypt -->|Force the lock| death

    ridge -->|Cross the bridge after answering “silence”| bridge
    ridge -->|Attack the gargoyle| death
    ridge -->|Three wrong answers exhaust health| death
    ridge -->|30-second timer expires| death

    bridge -->|Jump to the vault| vault
    bridge -->|Climb down to the rift| rift["Astral Rift"]
    vault -->|Tiptoe past the drake| treasure["Found the Treasure"]
    vault -->|Grab the necklace| death
    rift -->|"Cross with the Starlight Shard (required)"| new_world["Found a New World"]
    rift -->|Jump through without a light| death
```

## Peer Programming and Partner Review

We wrote pseudocode together and had each other write part of the JavaScript. We met on Teams to walk through the scene list, then reviewed the finished code for bugs (missing item checks, the timer, and the ending badges) before combining it.

## Project Files

- `index.html`: the page title and status, three story paragraphs, scene image, riddle form, three reusable story-choice buttons, ending message, bag, journal, clue list, and Save/Load/Start over controls.
- `styles.css`: the dark fantasy color palette, typography, responsive layout, status bar, image, riddle form, choice buttons, ending badges, inventory, journal, and utility controls.
- `script.js`: the 13 scenes, `Item`, `Scene`, and `Game` classes, item and riddle gates, health and ridge timer, scene image mapping, save/load, clues and journal display, hints, keyboard shortcuts, and event listeners.
- `assets/`: `scene.jpg` for the opening and keep scenes; `marsh-landscape.jpg` for the marsh and shrine; `stone-passage.jpg` for the tunnel, crypt, vault, treasure, and death scenes; `rocky-cliffs.jpg` for the ridge, bridge, rift, and new-world scenes; and `creak.wav` for the pickup sound.

- **Sound:** “Creaky wooden casket” — stephan; [public domain](https://commons.wikimedia.org/wiki/File:Creaky_wooden_casket.ogg#Licensing), [Commons source](https://commons.wikimedia.org/wiki/File:Creaky_wooden_casket.ogg).

- **Image:** “Burg Eltz am frühen Morgen” — Johannes Dörrstock; [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), [Commons source](https://commons.wikimedia.org/wiki/File:Burg_Eltz_am_fr%C3%BChen_Morgen.jpg).

- **Marsh:** “Marsh on Prospect Road in the Fog, Superior Township, Michigan - panoramio.jpg” — Dwight Burdette (cropped and color-adjusted); [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), [Commons source](https://commons.wikimedia.org/wiki/File:Marsh_on_Prospect_Road_in_the_Fog,_Superior_Township,_Michigan_-_panoramio.jpg).
- **Stone passage:** “Basement-of-chillon-castle.jpg” — Ioan Sameli (cropped and color-adjusted); [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/), [Commons source](https://commons.wikimedia.org/wiki/File:Basement-of-chillon-castle.jpg).
- **Rocky cliffs:** “Crumbling basalt sea cliff below Beinn Tighe - geograph.org.uk - 1465850.jpg” — George Brown (cropped and color-adjusted); [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/), [Commons source](https://commons.wikimedia.org/wiki/File:Crumbling_basalt_sea_cliff_below_Beinn_Tighe_-_geograph.org.uk_-_1465850.jpg).

Open `index.html` in a modern browser to play.

## Code Overview

- `Item`, `Scene`, and `Game` are the three classes. A `Scene` holds the title, text, and buttons for one room; `Game` holds the current room, bag, health, and flags.
- `enterScene()` records a visit, adds any scene item and clue, updates the journal, and creates an automatic checkpoint; it then calls `renderScene()` to paint the current state. `renderScene()` fills the three paragraphs, selects the scene image, updates the ending message and choices, and shows the riddle form when needed. The ridge timer starts when entering the ridge.
- `renderChoices()` fills the three reusable story buttons with IDs `story-choice-1`, `story-choice-2`, and `story-choice-3`. It hides unused buttons and choices whose item or riddle gate is not met. Bag, journal, and clue entries are still added to the page dynamically.
- `addItem()` adds an item to the bag array and the visible list. `renderInventory()` redraws that list after a load.
- `showClues()` uses a `for` loop to list everything discovered. `addJournal()` records each scene visit and solved riddle in the game state and displays it; `renderJournal()` rebuilds the journal after loading.
- Save writes a manual JSON save, while scene entries and riddle or health changes write an automatic checkpoint to a separate browser-storage key. Load restores the manual save when one exists, otherwise it uses the checkpoint; it validates the saved state and restores the journal with the rest of the game.
- The event listeners handle story-button clicks, the riddle form (`riddle-submit`), the image hover hint, and keyboard shortcuts. ArrowDown focuses a visible story choice, H shows the hint, and Escape hides it.
