// Boot and loop for The Last Light of Gull Rock.
// Owns the canvas, mouse and keyboard, and hands every click to the puzzle
// logic in state.js. In screenshot mode (?shot=...) it draws one frozen
// frame and stops; in play mode it animates gently and answers at once.

import { drawGame, inventorySlots, VIEW_H, VIEW_W } from './art.js';
import { playSound } from './audio.js';
import { INTRO_LINE, INTRO_SPEAKER } from './dialog.js';
import { stageShot } from './shots.js';
import { createState, HOTSPOTS, interact } from './state.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const shotMode = shotName !== null;

const state = createState();
state.dialogue = INTRO_LINE;
state.dialogueSpeaker = INTRO_SPEAKER;
if (shotMode) stageShot(shotName, state);

let startTime = performance.now();

/** Convert a mouse event to canvas coordinates (the canvas is 1280x720). */
function toCanvas(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

function pointIn(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h;
}

function hotspotAt(point) {
  for (const hs of HOTSPOTS) {
    if (pointIn(point, hs)) return hs.id;
  }
  return null;
}

function announce() {
  if (status) status.textContent = state.dialogueSpeaker + ': ' + state.dialogue;
}

/** Run one interaction and show + say its result immediately. */
function useHotspot(id) {
  const result = interact(state, id, state.selected);
  state.dialogue = result.line;
  state.dialogueSpeaker = result.speaker;
  playSound(result.sound);
  announce();
}

canvas.addEventListener('mousemove', (event) => {
  if (shotMode) return;
  const point = toCanvas(event);
  const id = hotspotAt(point);
  state.hovered = id;
  canvas.style.cursor = id ? 'pointer' : 'default';
});

canvas.addEventListener('click', (event) => {
  if (shotMode) return;
  const point = toCanvas(event);
  // Inventory first: pick an object up, or put it away.
  for (const slot of inventorySlots(state)) {
    if (slot.item && pointIn(point, slot)) {
      state.selected = state.selected === slot.item ? null : slot.item;
      playSound('click');
      return;
    }
  }
  const id = hotspotAt(point);
  if (id) useHotspot(id);
});

window.addEventListener('keydown', (event) => {
  if (shotMode) return;
  if (event.key === 'Tab') {
    event.preventDefault();
    state.focused = (state.focused + 1) % HOTSPOTS.length;
    state.hovered = HOTSPOTS[state.focused].id;
  } else if (event.key === 'Enter') {
    event.preventDefault();
    useHotspot(HOTSPOTS[state.focused].id);
  } else if (event.key === 'Escape') {
    state.selected = null;
    state.dialogue = INTRO_LINE;
    state.dialogueSpeaker = INTRO_SPEAKER;
    announce();
  }
});

function frame(now) {
  const t = shotMode ? 0 : (now - startTime) / 1000;
  drawGame(ctx, state, t);
  if (!shotMode) requestAnimationFrame(frame);
}

announce();
requestAnimationFrame(frame);
