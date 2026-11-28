import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const W = 3840;
const H = 2160;
const CX = W / 2; // 1920
const CY = H / 2; // 1080
const f = (n) => Number(n.toFixed(1));

let svg = [];
const push = (s) => svg.push(s);

push(`<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="background:#000000">
  <defs>
    <!-- 100% Pure Neutral Monochrome Black/Charcoal Vignette (Zero Blue Tint) -->
    <radialGradient id="bgVignette" cx="50%" cy="50%" r="60%">
      <stop offset="0%" stop-color="#0a0a0a"/>
      <stop offset="35%" stop-color="#050505"/>
      <stop offset="70%" stop-color="#020202"/>
      <stop offset="100%" stop-color="#000000"/>
    </radialGradient>

    <radialGradient id="centerBloom" cx="50%" cy="50%" r="42%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.06"/>
      <stop offset="40%" stop-color="#ffffff" stop-opacity="0.015"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>

    <!-- Distance fade mask so outer circuitry gently fades into pure black -->
    <radialGradient id="edgeFadeMaskGrad" cx="50%" cy="50%" r="54%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="1"/>
      <stop offset="65%" stop-color="#ffffff" stop-opacity="0.82"/>
      <stop offset="90%" stop-color="#ffffff" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.08"/>
    </radialGradient>
    <mask id="artFade">
      <rect width="${W}" height="${H}" fill="url(#edgeFadeMaskGrad)"/>
    </mask>

    <linearGradient id="dieBody" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0d0d0d"/>
      <stop offset="50%" stop-color="#060606"/>
      <stop offset="100%" stop-color="#020202"/>
    </linearGradient>

    <!-- Subtle, subdued neutral grey gradients for connecting lines -->
    <linearGradient id="traceFadeLeft" x1="100%" y1="0%" x2="0%" y2="0%">
      <stop offset="0%" stop-color="#585858" stop-opacity="0.55"/>
      <stop offset="55%" stop-color="#383838" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="#1c1c1c" stop-opacity="0.12"/>
    </linearGradient>

    <linearGradient id="traceFadeRight" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#585858" stop-opacity="0.55"/>
      <stop offset="55%" stop-color="#383838" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="#1c1c1c" stop-opacity="0.12"/>
    </linearGradient>

    <!-- Pure white phosphor bloom for the dotted rTech logo -->
    <filter id="dotGlow" x="-70%" y="-70%" width="240%" height="240%">
      <feGaussianBlur in="SourceGraphic" stdDeviation="2.6" result="b1"/>
      <feGaussianBlur in="SourceGraphic" stdDeviation="7.5" result="b2"/>
      <feGaussianBlur in="SourceGraphic" stdDeviation="18" result="b3"/>
      <feMerge>
        <feMergeNode in="b3"/>
        <feMergeNode in="b2"/>
        <feMergeNode in="b1"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>

  <style>
    /* Knock-out halo on all text so no line can ever visually clash with characters */
    text {
      font-family: 'DM Mono', 'JetBrains Mono', 'Consolas', monospace;
      paint-order: stroke fill;
      stroke: #020202;
      stroke-width: 7px;
      stroke-linejoin: round;
    }
    .hud-hi    { fill: #d4d4d4; font-size: 13.5px; font-weight: 500; letter-spacing: 2.2px; }
    .hud-mid   { fill: #787878; font-size: 11px; letter-spacing: 1.6px; }
    .hud-dim   { fill: #484848; font-size: 10px; letter-spacing: 1.4px; }
    .hud-micro { fill: #545454; font-size: 9px; letter-spacing: 1.1px; }
    /* Subdued, low-profile connecting lines */
    .trace-L   { fill: none; stroke: url(#traceFadeLeft); stroke-width: 1.0; stroke-linecap: round; stroke-linejoin: round; }
    .trace-R   { fill: none; stroke: url(#traceFadeRight); stroke-width: 1.0; stroke-linecap: round; stroke-linejoin: round; }
    .trace-hi  { fill: none; stroke: #787878; stroke-width: 1.25; stroke-opacity: 0.65; stroke-linecap: round; stroke-linejoin: round; }
    .trace-mid { fill: none; stroke: #404040; stroke-width: 0.95; stroke-opacity: 0.55; stroke-linecap: round; stroke-linejoin: round; }
    .trace-sub { fill: none; stroke: #222222; stroke-width: 0.8; stroke-linecap: round; stroke-linejoin: round; }
  </style>

  <!-- 1. PURE PITCH-BLACK BACKGROUND -->
  <rect width="${W}" height="${H}" fill="url(#bgVignette)"/>
  <circle cx="${CX}" cy="${CY}" r="920" fill="url(#centerBloom)"/>
`);

// ============================================================================
// 2. PRECISION CAD SUBSTRATE GRID & CROSSHAIRS (Pure Neutral Charcoal)
// ============================================================================
push(`  <g id="substrate-grid" mask="url(#artFade)">`);
const gridMaj = 200;
const gridMin = 50;
for (let x = 120; x < W; x += gridMin) {
  const maj = (x - 120) % gridMaj === 0;
  push(`    <line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="${maj ? '#0e0e0e' : '#070707'}" stroke-width="${maj ? 0.9 : 0.5}"/>`);
}
for (let y = 80; y < H; y += gridMin) {
  const maj = (y - 80) % gridMaj === 0;
  push(`    <line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${maj ? '#0e0e0e' : '#070707'}" stroke-width="${maj ? 0.9 : 0.5}"/>`);
}
for (let x = 120; x < W; x += gridMaj) {
  for (let y = 80; y < H; y += gridMaj) {
    const dist = Math.hypot(x - CX, y - CY);
    if (dist > 360) {
      push(`    <path d="M ${x - 7},${y} L ${x + 7},${y} M ${x},${y - 7} L ${x},${y + 7}" stroke="#1f1f1f" stroke-width="1.0"/>`);
    }
  }
}
push(`  </g>`);

// ============================================================================
// 3. CENTRAL ORBITAL CHRONOMETER & SPRINT GOVERNANCE RINGS
// ============================================================================
push(`  <g id="orbital-chronometer">
    <circle cx="${CX}" cy="${CY}" r="660" fill="none" stroke="#141414" stroke-width="0.9"/>
    <circle cx="${CX}" cy="${CY}" r="560" fill="none" stroke="#1c1c1c" stroke-width="1.0" stroke-dasharray="2 10"/>
    <circle cx="${CX}" cy="${CY}" r="475" fill="none" stroke="#242424" stroke-width="1.0"/>
    <circle cx="${CX}" cy="${CY}" r="435" fill="none" stroke="#1b1b1b" stroke-width="0.9" stroke-dasharray="24 8 4 8"/>
    <circle cx="${CX}" cy="${CY}" r="365" fill="none" stroke="#181818" stroke-width="0.9"/>
`);

for (let deg = 0; deg < 360; deg += 2) {
  const m = deg % 90;
  if (m >= 18 && m <= 72) {
    const rad = (deg * Math.PI) / 180;
    const isMajor = deg % 10 === 0;
    const rIn = 475;
    const rOut = isMajor ? 490 : 481;
    const x1 = f(CX + Math.cos(rad) * rIn);
    const y1 = f(CY + Math.sin(rad) * rIn);
    const x2 = f(CX + Math.cos(rad) * rOut);
    const y2 = f(CY + Math.sin(rad) * rOut);
    push(`    <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${isMajor ? '#484848' : '#222222'}" stroke-width="${isMajor ? 1.1 : 0.8}"/>`);
  }
}

const phaseArcs = [
  [-68, -22], [22, 68], [112, 158], [202, 248]
];
for (const [a1, a2] of phaseArcs) {
  const r = 520;
  const p1x = f(CX + Math.cos((a1 * Math.PI) / 180) * r);
  const p1y = f(CY + Math.sin((a1 * Math.PI) / 180) * r);
  const p2x = f(CX + Math.cos((a2 * Math.PI) / 180) * r);
  const p2y = f(CY + Math.sin((a2 * Math.PI) / 180) * r);
  push(`    <path d="M ${p1x},${p1y} A ${r},${r} 0 0 1 ${p2x},${p2y}" fill="none" stroke="#333333" stroke-width="1.2"/>`);
  push(`    <circle cx="${p1x}" cy="${p1y}" r="2.4" fill="#666666"/>`);
  push(`    <circle cx="${p2x}" cy="${p2y}" r="2.4" fill="#666666"/>`);
}
push(`  </g>`);

// ============================================================================
// 4. LEFT HEMISPHERE: THE HARDWARE SOUL (Subtle, Low-Profile Traces)
// ============================================================================
push(`  <g id="hardware-hemisphere" mask="url(#artFade)">`);

const socEdge = 210;

function pcbTraceL(pts, hi = false, endVia = true) {
  const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${f(p[0])},${f(p[1])}`).join(' ');
  push(`    <path d="${d}" class="${hi ? 'trace-hi' : 'trace-L'}"/>`);
  if (endVia) {
    const [ex, ey] = pts[pts.length - 1];
    push(`    <circle cx="${f(ex)}" cy="${f(ey)}" r="${hi ? 3.2 : 2.5}" fill="#030303" stroke="${hi ? '#888888' : '#4a4a4a'}" stroke-width="1.1"/>`);
  }
}

// A. Central-Left Parallel Differential Bus
for (let i = 0; i < 10; i++) {
  const offset = (i - 4.5) * 14;
  const py = CY + offset;
  const px = CX - socEdge;
  const spread = (i - 4.5) * 34;
  const ty = CY + spread;
  const dy = Math.abs(ty - py);
  const turn1X = CX - 310 - Math.abs(i - 4.5) * 14;
  const turn2X = turn1X - dy;
  const endX = 320 + (i % 3) * 90;
  const isHi = i === 4 || i === 5;
  pcbTraceL([[px, py], [turn1X, py], [turn2X, ty], [endX, ty]], isHi, true);
}

// B. Upper-Left PCB Bus Fan
for (let i = 0; i < 7; i++) {
  const py = CY - 155 + i * 13;
  const px = CX - socEdge;
  const turn1X = CX - 260 - i * 14;
  const targetY = 360 + i * 26;
  const dy = py - targetY;
  const turn2X = turn1X - dy;
  const endX = 520 + (i % 2) * 180;
  pcbTraceL([[px, py], [turn1X, py], [turn2X, targetY], [endX, targetY]], i === 0 || i === 3, true);
}

// C. Lower-Left PCB Bus Fan
for (let i = 0; i < 7; i++) {
  const py = CY + 77 + i * 13;
  const px = CX - socEdge;
  const turn1X = CX - 260 - (6 - i) * 14;
  const targetY = 1640 + i * 26;
  const dy = targetY - py;
  const turn2X = turn1X - dy;
  const endX = 520 + (i % 2) * 180;
  pcbTraceL([[px, py], [turn1X, py], [turn2X, targetY], [endX, targetY]], i === 3 || i === 6, true);
}

// D. Satellite Co-Processor Dies (Pure Neutral Monochrome)
function drawHardwareCoProc(cx, cy, size, idText, subText) {
  const h = size / 2;
  const x0 = cx - h, y0 = cy - h;
  push(`    <rect x="${x0}" y="${y0}" width="${size}" height="${size}" rx="6" fill="#040404" stroke="#525252" stroke-width="1.3"/>`);
  push(`    <rect x="${x0 + 8}" y="${y0 + 8}" width="${size - 16}" height="${size - 16}" rx="3" fill="none" stroke="#262626" stroke-width="0.9"/>`);
  const cell = (size - 28) / 4;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      push(`    <rect x="${f(x0 + 14 + c * cell + 1.5)}" y="${f(y0 + 14 + r * cell + 1.5)}" width="${f(cell - 3)}" height="${f(cell - 3)}" fill="#080808" stroke="#1e1e1e" stroke-width="0.7"/>`);
    }
  }
  const pins = 7;
  const step = size / (pins + 1);
  for (let i = 1; i <= pins; i++) {
    const p = i * step;
    push(`    <line x1="${f(x0 + p)}" y1="${y0 - 14}" x2="${f(x0 + p)}" y2="${y0}" stroke="#444444" stroke-width="1.1"/>`);
    push(`    <line x1="${f(x0 + p)}" y1="${y0 + size}" x2="${f(x0 + p)}" y2="${y0 + size + 14}" stroke="#444444" stroke-width="1.1"/>`);
    push(`    <line x1="${x0 - 14}" y1="${f(y0 + p)}" x2="${x0}" y2="${f(y0 + p)}" stroke="#444444" stroke-width="1.1"/>`);
    push(`    <line x1="${x0 + size}" y1="${f(y0 + p)}" x2="${x0 + size + 14}" y2="${f(y0 + p)}" stroke="#444444" stroke-width="1.1"/>`);
  }
  push(`    <text x="${cx}" y="${y0 - 26}" text-anchor="middle" class="hud-mid" fill="#a8a8a8">${idText}</text>`);
  push(`    <text x="${cx}" y="${y0 + size + 34}" text-anchor="middle" class="hud-micro">${subText}</text>`);
}

drawHardwareCoProc(430, 440, 116, 'SILICON_PHY // EVT_DVT_PVT', 'STEPPING_A2 · 3.2GHz · BOM_LOCKED');
drawHardwareCoProc(430, 1720, 116, 'FIRMWARE_HAL // HIL_VERIF', 'RTOS_KERNEL · ZERO_JITTER · JTAG_OK');

// E. Subtle Mixed-Signal Oscilloscope Pulse Train on Mid-Left
push(`    <path d="M 280,760 L 360,760 L 360,740 L 410,740 L 410,760 L 460,760 L 460,740 L 510,740 L 510,760 L 560,760 L 560,740 L 610,740 L 610,760 L 660,760 L 660,740 L 710,740 L 710,760 L 820,760" class="trace-mid"/>`);
push(`    <text x="280" y="724" class="hud-micro">CLK_DIFF_3.2GHz // EYE_DIAGRAM: OPEN (+4.8dB)</text>`);

push(`    <path d="M 280,1400 L 420,1400 L 435,1382 L 560,1382 L 575,1400 L 710,1400 L 725,1382 L 860,1382" class="trace-mid"/>`);
push(`    <path d="M 280,1382 L 420,1382 L 435,1400 L 560,1400 L 575,1382 L 710,1382 L 725,1400 L 860,1400" class="trace-sub"/>`);
push(`    <text x="280" y="1426" class="hud-micro">BUS_DATA_STREAM [127:0] // DETERMINISTIC_PAYLOAD</text>`);

push(`  </g>`);

// ============================================================================
// 5. RIGHT HEMISPHERE: SOFTWARE & PROJECT MANAGEMENT SOUL
// ============================================================================
push(`  <g id="software-pm-hemisphere" mask="url(#artFade)">`);

function pcbTraceR(pts, hi = false, endVia = true) {
  const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${f(p[0])},${f(p[1])}`).join(' ');
  push(`    <path d="${d}" class="${hi ? 'trace-hi' : 'trace-R'}"/>`);
  if (endVia) {
    const [ex, ey] = pts[pts.length - 1];
    push(`    <circle cx="${f(ex)}" cy="${f(ey)}" r="${hi ? 3.2 : 2.5}" fill="#030303" stroke="${hi ? '#888888' : '#4a4a4a'}" stroke-width="1.1"/>`);
  }
}

const branchOffsets = [-4.5, -3.5, -2.5, -1.5, -0.5, 0.5, 1.5, 2.5, 3.5, 4.5];
branchOffsets.forEach((b, i) => {
  const py = CY + b * 14;
  const px = CX + socEdge;
  const spreadY = CY + b * 36;
  const dy = Math.abs(spreadY - py);
  const turn1X = CX + 310 + Math.abs(b) * 14;
  const turn2X = turn1X + dy;

  let mergeY = CY;
  if (i < 3) mergeY = CY - 108;
  else if (i > 6) mergeY = CY + 108;

  const mergeStartX = 2940 + (i % 3) * 45;
  const mergeEndX = mergeStartX + Math.abs(spreadY - mergeY);
  const finalX = 3520;
  const isCrit = i === 4 || i === 5;
  pcbTraceR([[px, py], [turn1X, py], [turn2X, spreadY], [mergeStartX, spreadY], [mergeEndX, mergeY], [finalX, mergeY]], isCrit, true);
});

const pmMilestones = [
  { x: 2680, y: CY - 162, labelY: CY - 198, subY: CY - 180, label: 'M1 // ARCH_FREEZE',    sub: 'SPRINT_02 · LOCKED', hi: false },
  { x: 3040, y: CY,       labelY: CY - 46,  subY: CY - 28,  label: 'M2 // CRITICAL_PATH',  sub: 'ZERO_BLOCKERS',      hi: true  },
  { x: 2680, y: CY + 162, labelY: CY + 194, subY: CY + 212, label: 'M3 // API_CONTRACT',   sub: 'HAL_SW_SYNC',        hi: false },
  { x: 3320, y: CY - 108, labelY: CY - 142, subY: CY - 124, label: 'CI_CD // HIL_PASS',    sub: '99.98%_COVERAGE',    hi: false },
  { x: 3440, y: CY,       labelY: CY - 42,  subY: CY - 24,  label: 'GA // MASTER_RELEASE', sub: 'DETERMINISTIC_SHIP', hi: true  },
  { x: 3320, y: CY + 108, labelY: CY + 138, subY: CY + 156, label: 'OTA // FLEET_TELEM',   sub: 'SLA_99.999%',        hi: false },
];

for (const m of pmMilestones) {
  push(`    <circle cx="${m.x}" cy="${m.y}" r="${m.hi ? 9 : 6.5}" fill="#040404" stroke="${m.hi ? '#b0b0b0' : '#585858'}" stroke-width="${m.hi ? 1.6 : 1.2}"/>`);
  push(`    <circle cx="${m.x}" cy="${m.y}" r="${m.hi ? 3.2 : 2.0}" fill="${m.hi ? '#d0d0d0' : '#686868'}"/>`);
  push(`    <text x="${m.x}" y="${m.labelY}" text-anchor="middle" class="${m.hi ? 'hud-hi' : 'hud-mid'}">${m.label}</text>`);
  push(`    <text x="${m.x}" y="${m.subY}" text-anchor="middle" class="hud-micro">${m.sub}</text>`);
}

for (let i = 0; i < 7; i++) {
  const pyTop = CY - 155 + i * 13;
  const px = CX + socEdge;
  const turn1X = CX + 260 + i * 14;
  const targetYTop = 360 + i * 26;
  const turn2XTop = turn1X + (pyTop - targetYTop);
  const endXTop = 3320 - (i % 2) * 180;
  pcbTraceR([[px, pyTop], [turn1X, pyTop], [turn2XTop, targetYTop], [endXTop, targetYTop]], i === 0 || i === 3, true);

  const pyBot = CY + 77 + i * 13;
  const turn1XBot = CX + 260 + (6 - i) * 14;
  const targetYBot = 1640 + i * 26;
  const turn2XBot = turn1XBot + (targetYBot - pyBot);
  const endXBot = 3320 - (i % 2) * 180;
  pcbTraceR([[px, pyBot], [turn1XBot, pyBot], [turn2XBot, targetYBot], [endXBot, targetYBot]], i === 3 || i === 6, true);
}

drawHardwareCoProc(3410, 440, 116, 'DAG_ARBITER // SCOPE_ENGINE', 'CRITICAL_PATH · RISK_MITIGATION');
drawHardwareCoProc(3410, 1720, 116, 'VELOCITY_CORE // RELEASE_MUX', 'SPRINT_14D · BURNDOWN_NOMINAL');

push(`  </g>`);

// ============================================================================
// 6. TOP & BOTTOM VERTICAL SYNCHRONIZATION BUSES
// ============================================================================
push(`  <g id="vertical-sync-buses" mask="url(#artFade)">`);
for (let i = 0; i < 16; i++) {
  const offset = (i - 7.5) * 16;
  const px = CX + offset;
  const spreadX = CX + (i - 7.5) * 34;
  const dx = Math.abs(spreadX - px);
  const isHi = i === 7 || i === 8;

  const pyTop = CY - socEdge;
  const turn1Y = CY - 295 - Math.abs(i - 7.5) * 10;
  const turn2Y = turn1Y - dx;
  const endYTop = 210 + (i % 2) * 35;
  pcbTraceL([[px, pyTop], [px, turn1Y], [spreadX, turn2Y], [spreadX, endYTop]], isHi, true);

  const pyBot = CY + socEdge;
  const bTurn1Y = CY + 295 + Math.abs(i - 7.5) * 10;
  const bTurn2Y = bTurn1Y + dx;
  const endYBot = 1950 - (i % 2) * 35;
  pcbTraceL([[px, pyBot], [px, bTurn1Y], [spreadX, bTurn2Y], [spreadX, endYBot]], isHi, true);
}
push(`  </g>`);

// ============================================================================
// 7. CLEAN ARCHITECTURAL HUD TELEMETRY CALLOUTS
// ============================================================================
const hudCallouts = [
  { x: CX - 860, y: 300,  align: 'start', hi: '01 // HARDWARE_ENGINEERING', sub: 'SCHEMATIC · SILICON · PCB · EVT/DVT/PVT' },
  { x: CX + 860, y: 300,  align: 'end',   hi: '02 // PROJECT_ORCHESTRATION', sub: 'CRITICAL_PATH_DAG · SCOPE · RISK_ARBITER' },
  { x: CX - 860, y: 1850, align: 'start', hi: '03 // EMBEDDED_&_FIRMWARE',   sub: 'RTOS_HAL · SIGNAL_INTEGRITY · HIL_BENCH' },
  { x: CX + 860, y: 1850, align: 'end',   hi: '04 // SOFTWARE_&_DELIVERY',   sub: 'CI/CD_PIPELINE · ZERO_DEFECT · GA_RELEASE' },

  { x: CX - 860, y: CY - 235, align: 'start', hi: 'CORE_V4 // STATUS:NOMINAL',   sub: 'BUS_SPEED_MHz:3200 · TEMP_C:42.1' },
  { x: CX + 450, y: CY - 235, align: 'start', hi: 'SPRINT_SYNC // LOCKED',       sub: 'CADENCE:14.0d · DRIFT:0.000ms' },
  { x: CX - 860, y: CY + 230, align: 'start', hi: 'DATA_STREAM_A // HW_BUS',     sub: '101.4/67.8 · XY_COORD_55 · 128_BIT' },
  { x: CX + 450, y: CY + 230, align: 'start', hi: 'DATA_STREAM_B // SW_PIPE',    sub: 'THROUGHPUT:99.98% · SLA_VERIFIED' },

  { x: CX, y: 125,  align: 'middle', hi: 'rTech // HARDWARE &amp; SOFTWARE PROJECT MANAGEMENT ARCHITECTURE', sub: 'DETERMINISTIC SYSTEMS CONVERGENCE  ·  SILICON TO CLOUD' },
  { x: CX, y: 2045, align: 'middle', hi: 'SYSTEM_TELEMETRY // ALL_STAGE_GATES_VERIFIED', sub: 'EVT:PASS  ·  DVT:PASS  ·  PVT:PASS  ·  CI/CD:GREEN  ·  RELEASE:READY' },
];

push(`  <g id="hud-callouts">`);
for (const c of hudCallouts) {
  push(`    <text x="${c.x}" y="${c.y}" text-anchor="${c.align}" class="hud-hi">${c.hi}</text>`);
  push(`    <text x="${c.x}" y="${c.y + 22}" text-anchor="${c.align}" class="hud-micro">${c.sub}</text>`);
}
push(`  </g>`);

// ============================================================================
// 8. CENTRAL rTech SILICON PROCESSOR & GLOWING DOT-MATRIX LOGO (The Hero)
// ============================================================================
const pkgSize = 376;
const dieSize = 324;
const pX0 = CX - pkgSize / 2;
const pY0 = CY - pkgSize / 2;
const dX0 = CX - dieSize / 2;
const dY0 = CY - dieSize / 2;

push(`  <g id="central-rtech-hero">`);

for (let i = 0; i < 16; i++) {
  const pos = -105 + i * 14;
  push(`    <rect x="${CX - 210}" y="${CY + pos - 2.2}" width="22" height="4.4" fill="#0d0d0d" stroke="#585858" stroke-width="0.9"/>`);
  push(`    <rect x="${CX + 188}" y="${CY + pos - 2.2}" width="22" height="4.4" fill="#0d0d0d" stroke="#585858" stroke-width="0.9"/>`);
  push(`    <rect x="${CX + pos - 2.2}" y="${CY - 210}" width="4.4" height="22" fill="#0d0d0d" stroke="#585858" stroke-width="0.9"/>`);
  push(`    <rect x="${CX + pos - 2.2}" y="${CY + 188}" width="4.4" height="22" fill="#0d0d0d" stroke="#585858" stroke-width="0.9"/>`);
}

// Outer chip package (pure neutral grey border)
push(`    <rect x="${pX0}" y="${pY0}" width="${pkgSize}" height="${pkgSize}" rx="14" fill="#040404" stroke="#8a8a8a" stroke-width="1.8"/>`);
push(`    <rect x="${pX0 + 10}" y="${pY0 + 10}" width="${pkgSize - 20}" height="${pkgSize - 20}" rx="10" fill="none" stroke="#282828" stroke-width="1.0"/>`);

// Inner silicon die frame
push(`    <rect x="${dX0}" y="${dY0}" width="${dieSize}" height="${dieSize}" rx="12" fill="url(#dieBody)" stroke="#c8c8c8" stroke-width="1.8"/>`);

// Pin-1 registration fiducial dot
push(`    <circle cx="${dX0 + 22}" cy="${dY0 + 22}" r="4.2" fill="#d8d8d8"/>`);
push(`    <circle cx="${dX0 + 22}" cy="${dY0 + 22}" r="8.2" fill="none" stroke="#484848" stroke-width="1"/>`);
push(`    <text x="${dX0 + 38}" y="${dY0 + 26}" class="hud-micro" fill="#707070">PM_SoC // REV_4.2</text>`);

// Exact 1:1 Dot-Matrix "rTech" Logo
const rTechGlyphs = [
  { char: 'r', dots: [[0,4],[0,5],[0,6],[0,7],[0,8],[1,4],[1,3],[2,3],[3,3],[4,4]] },
  { char: 'T', dots: [[0,1],[1,1],[2,1],[3,1],[4,1],[2,2],[2,3],[2,4],[2,5],[2,6],[2,7],[2,8]] },
  { char: 'e', dots: [[1,3],[2,3],[3,3],[0,4],[4,4],[0,5],[1,5],[2,5],[3,5],[4,5],[0,6],[0,7],[1,8],[2,8],[3,8],[4,8]] },
  { char: 'c', dots: [[1,3],[2,3],[3,3],[0,4],[4,4],[0,5],[0,6],[0,7],[4,7],[1,8],[2,8],[3,8]] },
  { char: 'h', dots: [[0,1],[0,2],[0,3],[0,4],[0,5],[0,6],[0,7],[0,8],[1,4],[2,3],[3,3],[4,4],[4,5],[4,6],[4,7],[4,8]] }
];

const dotPitch = 9.4;
const dotRad = 3.4;
const gCols = 5;
const gGap = 1.9;
const totalCols = rTechGlyphs.length * gCols + (rTechGlyphs.length - 1) * gGap;
const logoW = (totalCols - 1) * dotPitch;
const lX0 = CX - logoW / 2;
const lY0 = CY - 4.7 * dotPitch;

// Faint unlit LED matrix inside the die (pure neutral grey)
push(`    <g opacity="0.10">`);
for (let gx = -2; gx <= totalCols + 1; gx++) {
  for (let gy = 0; gy <= 9; gy++) {
    push(`      <circle cx="${f(lX0 + gx * dotPitch)}" cy="${f(lY0 + gy * dotPitch)}" r="1.2" fill="#808080"/>`);
  }
}
push(`    </g>`);

// Glowing white rTech LED dots
push(`    <g filter="url(#dotGlow)">`);
rTechGlyphs.forEach((g, idx) => {
  const bCol = idx * (gCols + gGap);
  for (const [c, r] of g.dots) {
    push(`      <circle cx="${f(lX0 + (bCol + c) * dotPitch)}" cy="${f(lY0 + r * dotPitch)}" r="${dotRad}" fill="#ffffff"/>`);
  }
});
push(`    </g>`);

// Crisp white dot centers
push(`    <g>`);
rTechGlyphs.forEach((g, idx) => {
  const bCol = idx * (gCols + gGap);
  for (const [c, r] of g.dots) {
    push(`      <circle cx="${f(lX0 + (bCol + c) * dotPitch)}" cy="${f(lY0 + r * dotPitch)}" r="${f(dotRad * 0.82)}" fill="#ffffff"/>`);
  }
});
push(`    </g>`);

// Subtle micro-inscription beneath rTech inside the chip
push(`    <line x1="${CX - 115}" y1="${CY + 80}" x2="${CX + 115}" y2="${CY + 80}" stroke="#262626" stroke-width="1"/>`);
push(`    <text x="${CX}" y="${CY + 102}" text-anchor="middle" class="hud-micro" fill="#888888">HARDWARE  ·  SOFTWARE  ·  ORCHESTRATION</text>`);
push(`  </g>`);

// ============================================================================
// 9. MINIMAL PERIMETER FIDUCIALS
// ============================================================================
push(`  <g id="corner-fiducials" opacity="0.45">
    <path d="M 64,108 L 64,64 L 108,64" fill="none" stroke="#666666" stroke-width="1.6"/>
    <path d="M ${W - 108},64 L ${W - 64},64 L ${W - 64},108" fill="none" stroke="#666666" stroke-width="1.6"/>
    <path d="M 64,${H - 108} L 64,${H - 64} L 108,${H - 64}" fill="none" stroke="#666666" stroke-width="1.6"/>
    <path d="M ${W - 108},${H - 64} L ${W - 64},${H - 64} L ${W - 64},${H - 108}" fill="none" stroke="#666666" stroke-width="1.6"/>
  </g>
</svg>`);

const outSvgPath = path.join(__dirname, 'rtech-wallpaper-4k.svg');
fs.writeFileSync(outSvgPath, svg.join('\n'), 'utf8');
console.log('Generated pure monochrome 4K SVG:', outSvgPath, 'Size:', fs.statSync(outSvgPath).size, 'bytes');
