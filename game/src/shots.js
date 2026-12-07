// Screenshot scenes for ?shot=cover|drawer|talk|beacon.
// Each scene sets a real game state (the same flags real play would set) and
// a matching dialogue line, so the frame is exactly what a player would see
// at that moment. Shot frames are frozen: the renderer draws them at t = 0.

import { COVER_LINE, DRAWER_LINE, INTRO_LINE, INTRO_SPEAKER, TALK_LINE, WIN_LINE } from './dialog.js';
import { ITEM_FLINT, ITEM_KEY, ITEM_OIL } from './state.js';

function giveAll(state, items) {
  for (const item of items) {
    if (!state.inventory.includes(item)) state.inventory.push(item);
  }
}

/** Apply the named shot to a fresh state; unknown names fall back to the intro. */
export function stageShot(name, state) {
  state.dialogue = INTRO_LINE;
  state.dialogueSpeaker = INTRO_SPEAKER;
  if (name === 'cover') {
    state.drawerOpen = true;
    state.hasKey = true;
    state.chestOpen = true;
    state.hasOil = true;
    giveAll(state, [ITEM_KEY, ITEM_OIL]);
    state.dialogue = COVER_LINE;
    state.dialogueSpeaker = 'Wren';
    state.hovered = 'lamp';
    return;
  }
  if (name === 'drawer') {
    state.drawerOpen = true;
    state.hasKey = true;
    giveAll(state, [ITEM_KEY]);
    state.dialogue = DRAWER_LINE;
    state.dialogueSpeaker = 'Wren';
    state.hovered = 'drawer';
    return;
  }
  if (name === 'talk') {
    state.drawerOpen = true;
    state.hasKey = true;
    state.chestOpen = true;
    state.hasOil = true;
    state.lampOiled = true;
    state.hasFlint = true;
    state.miraTalks = 1;
    giveAll(state, [ITEM_KEY, ITEM_OIL, ITEM_FLINT]);
    state.dialogue = TALK_LINE;
    state.dialogueSpeaker = 'Mira';
    state.hovered = 'mira';
    return;
  }
  if (name === 'beacon') {
    state.drawerOpen = true;
    state.hasKey = true;
    state.chestOpen = true;
    state.hasOil = true;
    state.lampOiled = true;
    state.hasFlint = true;
    state.lampLit = true;
    state.won = true;
    state.miraTalks = 2;
    giveAll(state, [ITEM_KEY, ITEM_OIL, ITEM_FLINT]);
    state.dialogue = WIN_LINE;
    state.dialogueSpeaker = 'Wren';
    state.hovered = 'lamp';
  }
}
