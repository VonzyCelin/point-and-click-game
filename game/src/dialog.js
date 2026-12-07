// Dialogue lines for The Last Light of Gull Rock.
// Every line Wren or Mira speaks lives here, in one place, so the story can
// be re-read and tuned without touching the puzzle logic. Mira's memory is
// the point: what she says depends on what Wren has already done.

export const INTRO_LINE =
  'Dusk on Gull Rock. The keeper has vanished, the great lamp is dark, and a ship is making for the rocks. You are Wren, the apprentice — relight the lamp.';

export const INTRO_SPEAKER = 'Wren';

export const COVER_LINE =
  'The Brass Key opened the sea chest, and the Oil Can is yours. Now oil the great lamp — and mind the gull by the window. She remembers everything.';

export const DRAWER_LINE =
  'A heavy Brass Key — and the keeper’s note: “Oil the lamp. Mind the gull. She remembers.”';

export const TALK_LINE =
  'Mira hops closer, eyes bright. “You oiled it. Good. The keeper fed me when I remembered — so I remember for you.” Flint & Steel is yours now.';

export const WIN_LINE =
  'The great lamp roars to life! Its beam cuts the dusk and the ship turns away from the rocks. Gull Rock is saved!';

export const WIN_TITLE = 'THE LIGHT IS LIT';
export const WIN_SUBTITLE = 'The ship turns away from the rocks. Gull Rock is saved — and Wren is keeper now.';

/** Idle lines Mira offers when talked to before the lamp is oiled. */
export const MIRA_EARLY_LINES = [
  'Mira tilts her head. “Keeper’s gone. Lamp’s dry. You smell of ink, not oil, little Wren.”',
  'Mira ruffles her feathers. “No oil, no light, no fish. That is the rule of the rock.”',
  'Mira pecks at the sill. “The keeper always oiled the lamp before he talked to me. Always.”',
];

/** The objective line shown under the dialogue, so the player always knows the next step. */
export function objectiveLine(state) {
  if (state.lampLit) return 'Objective: the beacon burns — step out onto the gallery (brass door).';
  if (state.hasFlint) return 'Objective: use the Flint & Steel on the oil lamp.';
  if (state.lampOiled) return 'Objective: talk to Mira — she remembers what you did.';
  if (state.hasOil) return 'Objective: use the Oil Can on the oil lamp.';
  if (state.hasKey) return 'Objective: unlock the sea chest with the Brass Key.';
  if (state.drawerOpen) return 'Objective: the Brass Key is yours — try the sea chest.';
  return 'Objective: find the keeper’s key — search the desk drawer.';
}
