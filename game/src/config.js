// config.js — every named thing in DOCKSIDE DERBY: the pitch, the two clubs,
// their squads, the formations, the named weathers, the feats and the controls.
// No code in here plays the game; it only says what the game is.
export const CANVAS_W = 1280;
export const CANVAS_H = 720;

// The pitch lives between the HUD bar and the footer bar.
export const PITCH = {
  x: 48, y: 78, w: 1184, h: 556,
  line: '#eef6e9', stripeA: '#2f8f4e', stripeB: '#2a8347',
  surround: '#12351f',
};

// Goals sit on the short sides, centred vertically.
export const GOAL = { mouth: 132, depth: 26 };

export const STADIUM = {
  name: 'Dockside Arena',
  place: 'Old Harbour, Dockside',
  capacity: 18400,
  floodlights: 'Four amber towers, 2,200 lux',
};

export const WEATHERS = [
  {
    id: 'clear', name: 'Clear Night at Dockside', short: 'CLEAR NIGHT',
    grip: 1.0, note: 'Dry ball, true bounce', sky: 'clear',
  },
  {
    id: 'rain', name: 'Rain at Dockside', short: 'RAIN · GRIP −10%',
    grip: 0.9, note: 'Wet ball skids, passes run long', sky: 'rain',
  },
  {
    id: 'fog', name: 'Fog on the Harbour', short: 'FOG · SIGHT −15%',
    grip: 0.97, note: 'Mist off the water, short passes pay', sky: 'fog',
  },
];

// Two original clubs. No real club, player or kit is copied anywhere.
export const TEAMS = [
  {
    id: 'rovers', name: 'Dockside Rovers', short: 'DOCK',
    shirt: '#1d3a6e', shirtTrim: '#f2b705', shorts: '#f2f6f8',
    sock: '#1d3a6e', text: '#f2b705', home: true,
    motto: 'Built on the docks, finished in the box.',
  },
  {
    id: 'lights', name: 'Harbour Lights', short: 'HAR',
    shirt: '#0f766e', shirtTrim: '#f8fafc', shorts: '#0f2a28',
    sock: '#f8fafc', text: '#ffffff', home: false,
    motto: 'We play the way the tide moves — together.',
  },
];

// Full squads of eleven named players each. Five take the pitch (four outfield
// plus the keeper); the rest are named on the tactics board.
export const SQUADS = {
  rovers: [
    { name: 'Bram Kettle', pos: 'GK', num: 1 },
    { name: 'Ossian Wren', pos: 'DF', num: 2 },
    { name: 'Milo Ferrant', pos: 'DF', num: 4 },
    { name: 'Tomas Quill', pos: 'MF', num: 6 },
    { name: 'Jory Anselm', pos: 'MF', num: 8 },
    { name: 'Kit Marlowe', pos: 'FW', num: 9 },
    { name: 'Abel Strand', pos: 'DF', num: 3 },
    { name: 'Noor Haddad', pos: 'MF', num: 10 },
    { name: 'Ezra Cobb', pos: 'FW', num: 11 },
    { name: 'Silas Venn', pos: 'MF', num: 7 },
    { name: 'Ruth Calloway', pos: 'GK', num: 13 },
  ],
  lights: [
    { name: 'Ines Duarte', pos: 'GK', num: 1 },
    { name: 'Cato Lindqvist', pos: 'DF', num: 2 },
    { name: 'Mara Ellery', pos: 'DF', num: 5 },
    { name: 'Finn Okafor', pos: 'MF', num: 6 },
    { name: 'Lena Voss', pos: 'MF', num: 8 },
    { name: 'Theo Aldgate', pos: 'FW', num: 9 },
    { name: 'Sara Mendels', pos: 'DF', num: 3 },
    { name: 'Hugo Barrett', pos: 'MF', num: 10 },
    { name: 'Priya Nair', pos: 'FW', num: 11 },
    { name: 'Jonas Pike', pos: 'MF', num: 7 },
    { name: 'Ada Kowal', pos: 'GK', num: 12 },
  ],
};

// Four named shapes. Each lists the five on-pitch spots as fractions of the
// pitch (x from the team's own goal, y across the width).
export const FORMATIONS = [
  {
    id: 'harbour-221', name: 'Harbour 2-2-1', note: 'Two at the back, two engines, one fox.',
    spots: [
      { x: 0.06, y: 0.50, role: 'GK' },
      { x: 0.26, y: 0.28, role: 'DF' },
      { x: 0.26, y: 0.72, role: 'DF' },
      { x: 0.52, y: 0.32, role: 'MF' },
      { x: 0.52, y: 0.68, role: 'MF' },
      { x: 0.78, y: 0.50, role: 'FW' },
    ],
  },
  {
    id: 'dock-131', name: 'Dock 1-3-1', note: 'One sweeper, three across, one poacher.',
    spots: [
      { x: 0.06, y: 0.50, role: 'GK' },
      { x: 0.24, y: 0.50, role: 'DF' },
      { x: 0.48, y: 0.20, role: 'MF' },
      { x: 0.48, y: 0.50, role: 'MF' },
      { x: 0.48, y: 0.80, role: 'MF' },
      { x: 0.80, y: 0.50, role: 'FW' },
    ],
  },
  {
    id: 'tide-311', name: 'Tide 3-1-1', note: 'Three guard the door, one pulls strings.',
    spots: [
      { x: 0.06, y: 0.50, role: 'GK' },
      { x: 0.24, y: 0.20, role: 'DF' },
      { x: 0.24, y: 0.50, role: 'DF' },
      { x: 0.24, y: 0.80, role: 'DF' },
      { x: 0.55, y: 0.50, role: 'MF' },
      { x: 0.80, y: 0.50, role: 'FW' },
    ],
  },
  {
    id: 'lantern-122', name: 'Lantern 1-2-2', note: 'Two up top, always two up top.',
    spots: [
      { x: 0.06, y: 0.50, role: 'GK' },
      { x: 0.26, y: 0.50, role: 'DF' },
      { x: 0.52, y: 0.28, role: 'MF' },
      { x: 0.52, y: 0.72, role: 'MF' },
      { x: 0.78, y: 0.30, role: 'FW' },
      { x: 0.78, y: 0.70, role: 'FW' },
    ],
  },
];

// A goal is worth 1 + a bonus from the pass chain that built it.
// THE PASS PAYS: chain 3+ adds one, chain 5+ adds two.
export const PASS_CHAIN_BONUS = [
  { chain: 5, bonus: 2, label: 'CHAIN ×5 — GOAL WORTH 3!' },
  { chain: 3, bonus: 1, label: 'CHAIN ×3 — GOAL WORTH 2!' },
  { chain: 0, bonus: 0, label: 'GOAL!' },
];

export const FEATS = [
  { id: 'first-kick', name: 'First Kick', note: 'Kick off the derby.' },
  { id: 'chain-3', name: 'Chain of Three', note: 'Three passes in one move.' },
  { id: 'chain-5', name: 'Chain of Five', note: 'Five passes in one move.' },
  { id: 'long-ranger', name: 'Long Ranger', note: 'Score from outside the box.' },
  { id: 'clean-sheet', name: 'Clean Sheet', note: 'A half without conceding.' },
  { id: 'crowd-favourite', name: 'Crowd Favourite', note: 'Push the crowd meter to full.' },
  { id: 'iron-lungs', name: 'Iron Lungs', note: 'Finish a half above half stamina.' },
  { id: 'comeback', name: 'Comeback', note: 'Score after going behind.' },
  { id: 'hat-trick', name: 'Hat-Trick Hero', note: 'One player scores three.' },
  { id: 'derby-winner', name: 'Derby Winner', note: 'Win the Dockside Derby.' },
];

export const CONTROLS = [
  { keys: 'WASD / ARROWS', action: 'Move' },
  { keys: 'SPACE / J', action: 'Pass' },
  { keys: 'K', action: 'Shoot (hold to charge)' },
  { keys: 'SHIFT', action: 'Sprint / Press' },
  { keys: 'CLICK', action: 'Pass toward pointer' },
  { keys: 'TAB', action: 'Switch player' },
  { keys: 'P', action: 'Pause' },
  { keys: 'M', action: 'Mute' },
];

export const FOOTER_CONTENT =
  '2 NAMED TEAMS · 22 NAMED PLAYERS · 4 FORMATIONS · 3 WEATHERS · 2 HALVES · 10 FEATS · 1 DERBY';

export const MATCH = {
  halfSeconds: 90, // one game minute per real second: 90 minutes per half
  halves: 2,
  sprintDrain: 26, // stamina per second while sprinting
  staminaRegen: 14, // stamina per second while jogging
  pressStealChance: 0.55, // per second of close pressing, scaled by stamina
  aiShotRange: 300,
};
