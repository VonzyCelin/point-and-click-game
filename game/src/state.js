// Game state and the puzzle chain for The Last Light of Gull Rock.
// Pure logic: no DOM, no canvas here, so the chain can be exercised in Node.
// The story order is: drawer -> Brass Key -> sea chest -> Oil Can -> lamp
// (oil it) -> Mira the gull (she remembers) -> Flint & Steel -> lamp (light it)
// -> the beacon burns and the ship is saved.

import { MIRA_EARLY_LINES } from './dialog.js';

export const ITEM_KEY = 'key';
export const ITEM_OIL = 'oil';
export const ITEM_FLINT = 'flint';

export const ITEM_NAMES = {
  [ITEM_KEY]: 'Brass Key',
  [ITEM_OIL]: 'Oil Can',
  [ITEM_FLINT]: 'Flint & Steel',
};

/** The five clickable places in the study, in Tab order. */
export const HOTSPOTS = [
  { id: 'drawer', label: 'Desk drawer', x: 88, y: 412, w: 218, h: 72 },
  { id: 'chest', label: 'Sea chest', x: 872, y: 452, w: 212, h: 126 },
  { id: 'lamp', label: 'Oil lamp', x: 818, y: 148, w: 96, h: 146 },
  { id: 'mira', label: 'Mira the gull', x: 688, y: 278, w: 140, h: 100 },
  { id: 'door', label: 'Brass door', x: 1122, y: 142, w: 146, h: 438 },
];

export function createState() {
  return {
    drawerOpen: false,
    hasKey: false,
    chestOpen: false,
    hasOil: false,
    lampOiled: false,
    hasFlint: false,
    lampLit: false,
    won: false,
    miraTalks: 0,
    inventory: [],
    selected: null,
    dialogue: '',
    dialogueSpeaker: '',
    hovered: null,
    focused: 0,
    toast: '',
  };
}

export function inventoryHas(state, item) {
  return state.inventory.includes(item);
}

function give(state, item) {
  if (!inventoryHas(state, item)) state.inventory.push(item);
}

/**
 * Wren tries to use hotspot `id`, optionally with the selected inventory item.
 * Returns { line, speaker, sound } and mutates the state. `sound` is one of
 * 'click' | 'pickup' | 'unlock' | 'success' | 'fail' | 'talk'.
 */
export function interact(state, id, selected) {
  const use = selected || null;
  switch (id) {
    case 'drawer': {
      if (!state.drawerOpen) {
        state.drawerOpen = true;
        state.hasKey = true;
        give(state, ITEM_KEY);
        return {
          line: 'The drawer sticks, then gives. Inside: a heavy Brass Key, and a note in the keeper’s hand — “Oil the lamp. Mind the gull. She remembers.”',
          speaker: 'Wren',
          sound: 'pickup',
        };
      }
      return {
        line: state.hasKey
          ? 'Only the keeper’s note is left in the drawer. “Oil the lamp. Mind the gull. She remembers.”'
          : 'The drawer hangs open, empty.',
        speaker: 'Wren',
        sound: 'click',
      };
    }
    case 'chest': {
      if (!state.chestOpen) {
        if (use === ITEM_KEY) {
          state.chestOpen = true;
          state.hasOil = true;
          give(state, ITEM_OIL);
          state.selected = null;
          return {
            line: 'The Brass Key turns with a deep clunk. Inside the sea chest, wrapped in sailcloth: a full Oil Can, smelling of whale oil.',
            speaker: 'Wren',
            sound: 'unlock',
          };
        }
        if (state.hasKey) {
          return {
            line: 'The sea chest is locked tight with a brass padlock. The Brass Key should fit — select it in your inventory first, then click the chest.',
            speaker: 'Wren',
            sound: 'fail',
          };
        }
        return {
          line: 'A brass-bound sea chest, locked. The keeper must keep the key somewhere close — perhaps in his desk.',
          speaker: 'Wren',
          sound: 'fail',
        };
      }
      return {
        line: 'The chest stands open, sailcloth and old charts inside. The Oil Can is already in your hands.',
        speaker: 'Wren',
        sound: 'click',
      };
    }
    case 'lamp': {
      if (state.lampLit) {
        return {
          line: 'The great lamp burns steady and gold. Its beam sweeps the dark water — the ship will see Gull Rock tonight.',
          speaker: 'Wren',
          sound: 'click',
        };
      }
      if (use === ITEM_OIL && !state.lampOiled) {
        state.lampOiled = true;
        state.selected = null;
        return {
          line: 'You tip the Oil Can and the wick drinks it up, dark and slick. The lamp is oiled — now it only needs a spark.',
          speaker: 'Wren',
          sound: 'success',
        };
      }
      if (use === ITEM_FLINT && state.lampOiled) {
        state.lampLit = true;
        state.won = true;
        state.selected = null;
        return {
          line: 'Flint strikes steel — a spark catches, and the great lamp roars to life! Its beam cuts the dusk and the ship turns away from the rocks. Gull Rock is saved!',
          speaker: 'Wren',
          sound: 'success',
        };
      }
      if (use === ITEM_FLINT && !state.lampOiled) {
        return {
          line: 'The flint sparks, but the dry wick will not catch. This lamp needs oil first.',
          speaker: 'Wren',
          sound: 'fail',
        };
      }
      if (use === ITEM_OIL && state.lampOiled) {
        return {
          line: 'The lamp is already oiled and waiting. What it needs now is a spark.',
          speaker: 'Wren',
          sound: 'click',
        };
      }
      if (!state.lampOiled) {
        return {
          line: 'The great lamp hangs dark in its bracket, its wick dry as old rope. It needs oil before any spark will take.',
          speaker: 'Wren',
          sound: 'click',
        };
      }
      return {
        line: 'The lamp is oiled and ready. A spark is all it needs — and gulls do love shiny sparks.',
        speaker: 'Wren',
        sound: 'click',
      };
    }
    case 'mira': {
      state.miraTalks += 1;
      if (!state.lampOiled) {
        // Mira remembers how many times you have bothered her: she cycles
        // through her early lines instead of repeating one, and the last of
        // them always points back at the lamp.
        const line = MIRA_EARLY_LINES[(state.miraTalks - 1) % MIRA_EARLY_LINES.length];
        return {
          line: line + ' She will not help an apprentice who has not done the work.',
          speaker: 'Mira',
          sound: 'talk',
        };
      }
      if (!state.hasFlint) {
        state.hasFlint = true;
        give(state, ITEM_FLINT);
        return {
          line: 'Mira hops closer, eyes bright. “You oiled it. Good. The keeper fed me when I remembered — so I remember for you.” She drops a Flint & Steel at your feet. “Strike it true, Wren.”',
          speaker: 'Mira',
          sound: 'pickup',
        };
      }
      if (state.lampLit) {
        return {
          line: 'Mira puffs her chest with pride. “See? The ship turns! I told the keeper you would do. Now — fish. You owe me fish.”',
          speaker: 'Mira',
          sound: 'talk',
        };
      }
      return {
        line: 'Mira watches the oiled lamp and nods. “Spark, now. Strike the flint on the lamp, little Wren — the ship is close.”',
        speaker: 'Mira',
        sound: 'talk',
      };
    }
    case 'door': {
      if (state.won) {
        return {
          line: 'The brass door swings open onto the gallery walk. Below, the ship’s lanterns answer the beacon — safe. You did it, apprentice keeper.',
          speaker: 'Wren',
          sound: 'success',
        };
      }
      return {
        line: 'The brass door to the gallery is swollen shut with sea damp, and beyond it the wind howls. The lamp comes first — no keeper leaves a dark tower.',
        speaker: 'Wren',
        sound: 'fail',
      };
    }
    default:
      return { line: 'Nothing there.', speaker: 'Wren', sound: 'click' };
  }
}

/** A short hint line for the hotspot under the cursor, shown as its label. */
export function hotspotHint(state, id) {
  switch (id) {
    case 'drawer': return state.drawerOpen ? 'Drawer — open' : 'Desk drawer';
    case 'chest': return state.chestOpen ? 'Sea chest — open' : 'Sea chest — locked';
    case 'lamp':
      if (state.lampLit) return 'The great lamp — LIT';
      return state.lampOiled ? 'Oil lamp — oiled, needs a spark' : 'Oil lamp — dry wick';
    case 'mira': return state.lampOiled ? 'Mira the gull — she remembers' : 'Mira the gull';
    case 'door': return state.won ? 'Brass door — open the gallery' : 'Brass door';
    default: return id;
  }
}
