// Canvas painting for The Last Light of Gull Rock.
// Every pixel of the scene is drawn here in code — dusk sky, sea, the study,
// Wren, Mira the gull, the hotspots, the dialogue bar and the inventory strip.
// No images are loaded; the only art is vector shapes on one canvas.

import { HOTSPOTS, ITEM_FLINT, ITEM_KEY, ITEM_OIL, ITEM_NAMES, hotspotHint } from './state.js';
import { objectiveLine, WIN_SUBTITLE, WIN_TITLE } from './dialog.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;
const SCENE_H = 580;
const DIALOG_Y = 582;
const DIALOG_H = 70;
const INV_Y = 654;
const INV_H = 64;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** The dusk sky, sea, ship and rocks seen through the tall window. */
function drawWindowView(ctx, state, t) {
  const x0 = 478, y0 = 78, w = 324, h = 272;
  const sky = ctx.createLinearGradient(0, y0, 0, y0 + h);
  sky.addColorStop(0, '#2b2350');
  sky.addColorStop(0.45, '#7a3f6d');
  sky.addColorStop(0.75, '#e07a4e');
  sky.addColorStop(1, '#f2a65e');
  ctx.fillStyle = sky;
  ctx.fillRect(x0, y0, w, h);
  // Low sun, half sunk.
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(x0 + 210, y0 + 168, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 217, 138, 0.35)';
  ctx.beginPath();
  ctx.arc(x0 + 210, y0 + 168, 44, 0, Math.PI * 2);
  ctx.fill();
  // Stars creeping in at the top.
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  const stars = [[20, 18], [70, 34], [150, 14], [260, 26], [300, 44], [110, 52], [230, 60]];
  for (const [sx, sy] of stars) ctx.fillRect(x0 + sx, y0 + sy, 2, 2);
  // Sea.
  const sea = ctx.createLinearGradient(0, y0 + 185, 0, y0 + h);
  sea.addColorStop(0, '#b45a4a');
  sea.addColorStop(0.4, '#5c3a5e');
  sea.addColorStop(1, '#2c2340');
  ctx.fillStyle = sea;
  ctx.fillRect(x0, y0 + 185, w, h - 185);
  ctx.strokeStyle = 'rgba(255, 190, 120, 0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) {
    const wy = y0 + 205 + i * 18;
    ctx.beginPath();
    for (let px = 0; px <= w; px += 12) {
      const wave = Math.sin((px + t * 30 + i * 40) * 0.05) * 3;
      if (px === 0) ctx.moveTo(x0 + px, wy + wave);
      else ctx.lineTo(x0 + px, wy + wave);
    }
    ctx.stroke();
  }
  // The ship offshore, heading for the rocks.
  const shipX = x0 + 92, shipY = y0 + 196;
  ctx.fillStyle = '#1d1428';
  ctx.beginPath();
  ctx.moveTo(shipX - 34, shipY + 16);
  ctx.lineTo(shipX + 40, shipY + 16);
  ctx.lineTo(shipX + 30, shipY + 30);
  ctx.lineTo(shipX - 24, shipY + 30);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(shipX - 4, shipY - 22, 4, 40);
  ctx.beginPath();
  ctx.moveTo(shipX, shipY - 22);
  ctx.lineTo(shipX + 26, shipY - 2);
  ctx.lineTo(shipX, shipY - 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(shipX - 18, shipY + 2, 5, 5);
  ctx.fillRect(shipX + 6, shipY + 2, 5, 5);
  // Jagged rocks near the ship.
  ctx.fillStyle = '#241a30';
  ctx.beginPath();
  ctx.moveTo(x0 + 150, y0 + h);
  ctx.lineTo(x0 + 158, y0 + 222);
  ctx.lineTo(x0 + 172, y0 + h);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x0 + 186, y0 + h);
  ctx.lineTo(x0 + 196, y0 + 236);
  ctx.lineTo(x0 + 208, y0 + h);
  ctx.closePath();
  ctx.fill();
  // Window frame and arch.
  ctx.strokeStyle = '#4a2f1d';
  ctx.lineWidth = 12;
  ctx.strokeRect(x0 - 6, y0 - 6, w + 12, h + 12);
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x0 + w / 2, y0 - 6);
  ctx.lineTo(x0 + w / 2, y0 + h + 6);
  ctx.moveTo(x0 - 6, y0 + h / 2);
  ctx.lineTo(x0 + w + 6, y0 + h / 2);
  ctx.stroke();
  // Sill.
  ctx.fillStyle = '#5a3a24';
  ctx.fillRect(x0 - 18, y0 + h + 6, w + 36, 14);
}

/** Mira the gull, perched on the window sill, white with a grey wing. */
function drawMira(ctx, state, t) {
  const bx = 748, by = 346;
  const bob = state.lampLit ? 0 : Math.sin(t * 2) * 2;
  ctx.save();
  ctx.translate(bx, by + bob);
  // Tail and body.
  ctx.fillStyle = '#f4f1e8';
  ctx.beginPath();
  ctx.ellipse(0, 0, 30, 18, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-26, -6);
  ctx.lineTo(-44, -14);
  ctx.lineTo(-40, 2);
  ctx.closePath();
  ctx.fill();
  // Grey wing.
  ctx.fillStyle = '#b9bec9';
  ctx.beginPath();
  ctx.ellipse(-2, -2, 22, 11, -0.3, 0, Math.PI * 2);
  ctx.fill();
  // Head and beak.
  ctx.fillStyle = '#f4f1e8';
  ctx.beginPath();
  ctx.arc(24, -16, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a13c';
  ctx.beginPath();
  ctx.moveTo(34, -19);
  ctx.lineTo(48, -14);
  ctx.lineTo(34, -11);
  ctx.closePath();
  ctx.fill();
  // Eye — bright and watching.
  ctx.fillStyle = '#1d1428';
  ctx.beginPath();
  ctx.arc(28, -18, 2.6, 0, Math.PI * 2);
  ctx.fill();
  // Legs.
  ctx.strokeStyle = '#e8a13c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-6, 14);
  ctx.lineTo(-6, 22);
  ctx.moveTo(8, 14);
  ctx.lineTo(8, 22);
  ctx.stroke();
  ctx.restore();
}

/** Wren, the apprentice keeper: teal hooded cloak, readable by silhouette. */
function drawWren(ctx, state, t) {
  const cx = 400, ground = 578;
  const sway = Math.sin(t * 1.4) * 2;
  ctx.save();
  ctx.translate(cx + sway, 0);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, ground + 2, 46, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Cloak.
  const cloak = ctx.createLinearGradient(0, 360, 0, ground);
  cloak.addColorStop(0, '#2e7f7a');
  cloak.addColorStop(1, '#1d4f4c');
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(-14, 372);
  ctx.quadraticCurveTo(-52, 440, -46, ground);
  ctx.lineTo(46, ground);
  ctx.quadraticCurveTo(52, 440, 14, 372);
  ctx.closePath();
  ctx.fill();
  // Cloak clasp and belt.
  ctx.fillStyle = '#e8c25e';
  ctx.beginPath();
  ctx.arc(0, 396, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-34, 486, 68, 8);
  // Hood and face.
  ctx.fillStyle = '#2e7f7a';
  ctx.beginPath();
  ctx.arc(0, 348, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f0c9a0';
  ctx.beginPath();
  ctx.arc(0, 352, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e7f7a';
  ctx.beginPath();
  ctx.arc(0, 340, 21, Math.PI, Math.PI * 2);
  ctx.fill();
  // Eyes.
  ctx.fillStyle = '#1d1428';
  ctx.beginPath();
  ctx.arc(-7, 350, 2.4, 0, Math.PI * 2);
  ctx.arc(7, 350, 2.4, 0, Math.PI * 2);
  ctx.fill();
  // Boots peeking out.
  ctx.fillStyle = '#3a2417';
  ctx.fillRect(-30, ground - 12, 22, 12);
  ctx.fillRect(10, ground - 12, 22, 12);
  // Hand holding a small lantern that glows once the lamp is lit.
  ctx.fillStyle = '#f0c9a0';
  ctx.beginPath();
  ctx.arc(44, 452, 8, 0, Math.PI * 2);
  ctx.fill();
  if (state.lampLit) {
    ctx.fillStyle = 'rgba(255, 200, 90, 0.5)';
    ctx.beginPath();
    ctx.arc(52, 452, 22, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** The desk with its drawer (open shows the key's glint and the note). */
function drawDesk(ctx, state) {
  ctx.fillStyle = '#6b4426';
  ctx.fillRect(52, 372, 286, 18);
  ctx.fillStyle = '#5a3a20';
  ctx.fillRect(62, 390, 14, 190);
  ctx.fillRect(314, 390, 14, 190);
  // Drawer front.
  ctx.fillStyle = state.drawerOpen ? '#7d5230' : '#6b4426';
  ctx.fillRect(88, 412, 218, 72);
  ctx.strokeStyle = '#3a2417';
  ctx.lineWidth = 3;
  ctx.strokeRect(88, 412, 218, 72);
  ctx.fillStyle = '#e8c25e';
  ctx.beginPath();
  ctx.arc(197, 448, 7, 0, Math.PI * 2);
  ctx.fill();
  if (state.drawerOpen) {
    ctx.fillStyle = '#2e2013';
    ctx.fillRect(96, 420, 202, 20);
    ctx.fillStyle = '#f4ead2';
    ctx.fillRect(120, 424, 90, 12);
    ctx.strokeStyle = '#8a6d3b';
    ctx.lineWidth = 1;
    ctx.strokeRect(120, 424, 90, 12);
    if (!state.hasKey) {
      ctx.fillStyle = '#e8c25e';
      ctx.beginPath();
      ctx.arc(250, 430, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Papers, inkwell and a quill on the desk top.
  ctx.fillStyle = '#f4ead2';
  ctx.fillRect(90, 352, 70, 20);
  ctx.fillRect(110, 344, 60, 18);
  ctx.fillStyle = '#1d1428';
  ctx.fillRect(268, 352, 22, 20);
  ctx.strokeStyle = '#f4f1e8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(292, 350);
  ctx.lineTo(316, 330);
  ctx.stroke();
  // A candle that burns once the beacon is lit.
  ctx.fillStyle = '#f4ead2';
  ctx.fillRect(240, 348, 10, 24);
  if (state.lampLit) {
    ctx.fillStyle = '#ffcf5e';
    ctx.beginPath();
    ctx.ellipse(245, 340, 5, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The brass-bound sea chest, lid shut or open. */
function drawChest(ctx, state) {
  const x = 872, y = 452, w = 212, h = 126;
  ctx.fillStyle = '#4a2f1d';
  ctx.fillRect(x - 6, y + h, w + 12, 10);
  ctx.fillStyle = '#6b4426';
  ctx.fillRect(x, y + 34, w, h - 34);
  // Lid.
  ctx.fillStyle = '#7d5230';
  if (state.chestOpen) {
    // Lid swung back on its hinge: it stands as a raised slab behind the
    // chest's mouth, so the open chest reads as open at a glance.
    ctx.save();
    ctx.translate(x + w / 2, y + 6);
    ctx.rotate(-0.12);
    ctx.fillRect(-w / 2, -52, w, 34);
    ctx.fillStyle = '#c9a227';
    ctx.fillRect(-w / 2 + 18, -52, 12, 34);
    ctx.fillRect(w / 2 - 30, -52, 12, 34);
    ctx.restore();
  } else {
    ctx.fillRect(x, y, w, 34);
  }
  // Brass bands and padlock.
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(x + 18, y, 12, h);
  ctx.fillRect(x + w - 30, y, 12, h);
  ctx.fillRect(x, y + 30, w, 6);
  if (!state.chestOpen) {
    ctx.fillStyle = '#e8c25e';
    ctx.fillRect(x + w / 2 - 12, y + 26, 24, 26);
    ctx.strokeStyle = '#8a6d3b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 24, 9, Math.PI, 0);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#2e2013';
    ctx.fillRect(x + 20, y + 40, w - 40, 22);
    ctx.fillStyle = '#f4ead2';
    ctx.fillRect(x + 40, y + 44, 60, 12);
  }
}

/** The great oil lamp on its wall bracket, with its flame when lit. */
function drawLamp(ctx, state, t) {
  const x = 818, y = 148;
  // Bracket.
  ctx.strokeStyle = '#3a2417';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + 48, y + 10);
  ctx.lineTo(x + 48, y + 140);
  ctx.moveTo(x + 48, y + 60);
  ctx.lineTo(x + 10, y + 60);
  ctx.stroke();
  // Glow when lit.
  if (state.lampLit) {
    const flicker = 0.75 + Math.sin(t * 6) * 0.08 + Math.sin(t * 13) * 0.05;
    const glow = ctx.createRadialGradient(x + 48, y + 96, 8, x + 48, y + 96, 190 * flicker);
    glow.addColorStop(0, 'rgba(255, 210, 110, 0.55)');
    glow.addColorStop(1, 'rgba(255, 210, 110, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 160, y - 110, 420, 420);
  }
  // Lamp body: brass reservoir, glass chimney, wick.
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.ellipse(x + 48, y + 118, 34, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = state.lampOiled || state.lampLit ? 'rgba(255, 220, 130, 0.75)' : 'rgba(200, 210, 220, 0.45)';
  ctx.beginPath();
  ctx.moveTo(x + 32, y + 108);
  ctx.lineTo(x + 36, y + 58);
  ctx.lineTo(x + 60, y + 58);
  ctx.lineTo(x + 64, y + 108);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a6d3b';
  ctx.fillRect(x + 40, y + 50, 16, 8);
  if (state.lampLit) {
    const fl = 1 + Math.sin(t * 7) * 0.12;
    ctx.fillStyle = '#ffcf5e';
    ctx.beginPath();
    ctx.ellipse(x + 48, y + 82, 9, 16 * fl, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3c0';
    ctx.beginPath();
    ctx.ellipse(x + 48, y + 86, 4.5, 9 * fl, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (state.lampOiled) {
    ctx.fillStyle = '#5a4632';
    ctx.fillRect(x + 45, y + 96, 6, 10);
  }
  // The beam, once lit, sweeps out through the window to the ship.
  if (state.lampLit) {
    ctx.save();
    ctx.globalAlpha = 0.28 + Math.sin(t * 2) * 0.05;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(x + 48, y + 90);
    ctx.lineTo(560, 120);
    ctx.lineTo(560, 260);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

/** The brass door with its round porthole. */
function drawDoor(ctx, state) {
  const x = 1122, y = 142, w = 146, h = 438;
  const door = ctx.createLinearGradient(x, 0, x + w, 0);
  door.addColorStop(0, '#8a6d3b');
  door.addColorStop(0.5, '#a8873f');
  door.addColorStop(1, '#7a5f2e');
  ctx.fillStyle = door;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#4a3410';
  ctx.lineWidth = 4;
  ctx.strokeRect(x, y, w, h);
  ctx.strokeRect(x + 12, y + 12, w - 24, h - 24);
  // Porthole showing the dusk sea.
  ctx.fillStyle = '#2b2350';
  ctx.beginPath();
  ctx.arc(x + w / 2, y + 120, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e07a4e';
  ctx.beginPath();
  ctx.arc(x + w / 2, y + 120, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c2340';
  ctx.fillRect(x + w / 2 - 26, y + 128, 52, 18);
  ctx.strokeStyle = '#e8c25e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(x + w / 2, y + 120, 34, 0, Math.PI * 2);
  ctx.stroke();
  // Handle.
  ctx.fillStyle = '#e8c25e';
  ctx.beginPath();
  ctx.arc(x + 22, y + 300, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x + 22, y + 300, 26, 6);
  if (state.won) {
    ctx.fillStyle = 'rgba(255, 220, 130, 0.5)';
    ctx.fillRect(x + 4, y + 4, w - 8, h - 8);
  }
}

/** Small icons for the inventory strip, drawn in code. */
function drawItemIcon(ctx, item, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  if (item === ITEM_KEY) {
    ctx.strokeStyle = '#e8c25e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-8, 0, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1, 0);
    ctx.lineTo(18, 0);
    ctx.moveTo(12, 0);
    ctx.lineTo(12, 8);
    ctx.moveTo(18, 0);
    ctx.lineTo(18, 8);
    ctx.stroke();
  } else if (item === ITEM_OIL) {
    ctx.fillStyle = '#c9a227';
    ctx.fillRect(-14, -8, 26, 22);
    ctx.beginPath();
    ctx.moveTo(12, -8);
    ctx.lineTo(20, -16);
    ctx.lineTo(24, -12);
    ctx.lineTo(16, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8a6d3b';
    ctx.fillRect(-4, -14, 8, 6);
    ctx.fillStyle = '#f4ead2';
    ctx.font = 'bold 9px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('OIL', -1, 7);
  } else if (item === ITEM_FLINT) {
    ctx.fillStyle = '#8a8f9a';
    ctx.beginPath();
    ctx.moveTo(-16, 8);
    ctx.lineTo(-4, -12);
    ctx.lineTo(8, -8);
    ctx.lineTo(16, 8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#e8c25e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-12, -14);
    ctx.lineTo(14, 10);
    ctx.stroke();
    ctx.fillStyle = '#ffcf5e';
    ctx.beginPath();
    ctx.arc(16, -16, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** The golden glow + label that mark a hotspot as usable. */
function drawHotspotMarks(ctx, state) {
  for (let i = 0; i < HOTSPOTS.length; i += 1) {
    const hs = HOTSPOTS[i];
    const active = state.hovered === hs.id || state.focused === i;
    if (!active) {
      // A faint shimmer so hotspots still read as usable at a glance.
      ctx.save();
      ctx.globalAlpha = 0.35;
      ctx.strokeStyle = '#ffd98a';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      roundRect(ctx, hs.x, hs.y, hs.w, hs.h, 10);
      ctx.stroke();
      ctx.restore();
      continue;
    }
    ctx.save();
    ctx.strokeStyle = '#ffd98a';
    ctx.lineWidth = 4;
    ctx.shadowColor = '#ffcf5e';
    ctx.shadowBlur = 18;
    roundRect(ctx, hs.x, hs.y, hs.w, hs.h, 10);
    ctx.stroke();
    ctx.restore();
    // Floating label above the hotspot.
    const label = hotspotHint(state, hs.id);
    ctx.font = 'bold 16px Georgia, serif';
    const tw = ctx.measureText(label).width;
    const lx = Math.max(8, Math.min(VIEW_W - tw - 28, hs.x + hs.w / 2 - tw / 2 - 10));
    const ly = Math.max(8, hs.y - 34);
    ctx.fillStyle = 'rgba(20, 14, 8, 0.9)';
    roundRect(ctx, lx, ly, tw + 20, 26, 8);
    ctx.fill();
    ctx.strokeStyle = '#e8c25e';
    ctx.lineWidth = 1.5;
    roundRect(ctx, lx, ly, tw + 20, 26, 8);
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, lx + 10, ly + 14);
  }
}

/** The dialogue bar at the bottom: a line is always visible here. */
function drawDialogueBar(ctx, state) {
  ctx.fillStyle = '#241a12';
  ctx.fillRect(0, DIALOG_Y, VIEW_W, DIALOG_H);
  ctx.fillStyle = '#f4ead2';
  ctx.fillRect(0, DIALOG_Y, VIEW_W, 3);
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  const speaker = state.dialogueSpeaker || 'Wren';
  ctx.fillStyle = '#e8c25e';
  ctx.fillText(speaker + ':', 24, DIALOG_Y + 24);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#f4ead2';
  const lines = wrapText(ctx, state.dialogue, VIEW_W - 48);
  lines.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, 24, DIALOG_Y + 46 + i * 18);
  });
  // Objective, right-aligned on the first line.
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillStyle = '#c9b896';
  const obj = objectiveLine(state);
  ctx.textAlign = 'right';
  ctx.fillText(obj, VIEW_W - 24, DIALOG_Y + 24);
  ctx.textAlign = 'left';
}

/** The inventory strip: collected objects, always visible. */
function drawInventory(ctx, state) {
  ctx.fillStyle = '#1a130c';
  ctx.fillRect(0, INV_Y, VIEW_W, INV_H);
  ctx.fillStyle = '#e8c25e';
  ctx.fillRect(0, INV_Y, VIEW_W, 2);
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillStyle = '#e8c25e';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('INVENTORY', 24, INV_Y + INV_H / 2);
  const slots = 6;
  const slotSize = 52;
  const startX = 170;
  for (let i = 0; i < slots; i += 1) {
    const x = startX + i * (slotSize + 10);
    const y = INV_Y + 6;
    const item = state.inventory[i];
    ctx.fillStyle = item ? '#3a2c1a' : '#241a12';
    roundRect(ctx, x, y, slotSize, slotSize, 8);
    ctx.fill();
    ctx.strokeStyle = state.selected === item && item ? '#ffd98a' : '#6b5a3e';
    ctx.lineWidth = state.selected === item && item ? 3 : 1.5;
    roundRect(ctx, x, y, slotSize, slotSize, 8);
    ctx.stroke();
    if (item) {
      drawItemIcon(ctx, item, x + slotSize / 2, y + slotSize / 2 - 6, slotSize);
      ctx.font = '10px Georgia, serif';
      ctx.fillStyle = '#f4ead2';
      ctx.textAlign = 'center';
      ctx.fillText(ITEM_NAMES[item], x + slotSize / 2, y + slotSize - 8);
    }
  }
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillStyle = '#c9b896';
  ctx.textAlign = 'right';
  const hint = state.selected
    ? `Using ${ITEM_NAMES[state.selected]} — click a hotspot, or click it again to put it away.`
    : 'Click an object, then click where to use it. Tab cycles hotspots, Enter uses one.';
  ctx.fillText(hint, VIEW_W - 24, INV_Y + INV_H / 2);
  ctx.textAlign = 'left';
}

/** The win banner over the scene once the beacon is lit. */
function drawWinBanner(ctx, state) {
  if (!state.won) return;
  ctx.save();
  ctx.fillStyle = 'rgba(20, 14, 8, 0.72)';
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(WIN_TITLE, VIEW_W / 2, 250);
  ctx.fillStyle = '#f4ead2';
  ctx.font = '20px Georgia, serif';
  ctx.fillText(WIN_SUBTITLE, VIEW_W / 2, 292);
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillStyle = '#c9b896';
  ctx.fillText('Click the brass door to step out onto the gallery.', VIEW_W / 2, 326);
  ctx.restore();
}

/** Paint one frozen frame of the whole game. `t` is seconds; pass 0 for shots. */
export function drawGame(ctx, state, t) {
  // Room: warm plaster wall and plank floor.
  const wall = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  wall.addColorStop(0, '#3d2c1e');
  wall.addColorStop(1, '#5a4028');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);
  ctx.fillStyle = '#4a3423';
  ctx.fillRect(0, 560, VIEW_W, 20);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = 586 - 20; y < SCENE_H; y += 14) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_W, y);
    ctx.stroke();
  }
  // Title plaque over the door-side wall.
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e8c25e';
  ctx.fillText('THE LAST LIGHT OF GULL ROCK', VIEW_W / 2, 36);
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillStyle = '#c9b896';
  ctx.fillText('A lighthouse mystery in one room', VIEW_W / 2, 56);

  drawWindowView(ctx, state, t);
  drawDoor(ctx, state);
  drawLamp(ctx, state, t);
  drawDesk(ctx, state);
  drawChest(ctx, state);
  drawMira(ctx, state, t);
  drawWren(ctx, state, t);
  drawHotspotMarks(ctx, state);
  drawDialogueBar(ctx, state);
  drawInventory(ctx, state);
  drawWinBanner(ctx, state);
}

/** Inventory slot rectangles, shared by hit-testing in main.js. */
export function inventorySlots(state) {
  const slots = [];
  const slotSize = 52;
  const startX = 170;
  for (let i = 0; i < 6; i += 1) {
    slots.push({
      x: startX + i * (slotSize + 10),
      y: INV_Y + 6,
      w: slotSize,
      h: slotSize,
      item: state.inventory[i] || null,
    });
  }
  return slots;
}
