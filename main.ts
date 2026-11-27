// The World Today — Friday, 27 November 2026.
// A newspaper front page drawn with @napi-rs/canvas, 1024x1024.
// Deterministic: no clock, no randomness, no network.
import { createCanvas } from "@napi-rs/canvas";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const W = 1024;
const H = 1024;
const PAPER = "#f8f3e6";
const INK = "#191713";
const RED = "#a31621";
const BLUE = "#2e5f7a";
const GREY = "#5c564a";
const RULE = "#191713";

const canvas = createCanvas(W, H);
const ctx = canvas.getContext("2d");

// ---------- helpers ----------
function wrap(text, maxWidth, font) {
  ctx.font = font;
  const words = text.split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const test = line ? line + " " + word : word;
    if (ctx.measureText(test).width <= maxWidth) {
      line = test;
    } else {
      if (line) lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawLines(lines, x, y, lineHeight, font, color) {
  ctx.fillStyle = color;
  ctx.font = font;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  lines.forEach((line, i) => ctx.fillText(line, x, y + i * lineHeight));
}

function hrule(x, y, w, thick) {
  ctx.fillStyle = RULE;
  ctx.fillRect(x, y, w, thick);
}

function kicker(text, x, y) {
  ctx.fillStyle = RED;
  ctx.font = "bold 17px 'Noto Sans', sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillText(text, x, y);
}

function headline(text, x, y, maxWidth, size) {
  const font = `bold ${size}px 'Noto Serif', serif`;
  const lines = wrap(text, maxWidth, font);
  drawLines(lines, x, y, size * 1.12, font, INK);
  return lines.length * size * 1.12;
}

function deck(text, x, y, maxWidth, size) {
  const font = `${size}px 'Noto Serif', serif`;
  const lines = wrap(text, maxWidth, font);
  drawLines(lines, x, y, size * 1.35, font, GREY);
  return lines.length * size * 1.35;
}

// One short deck line, kept to a single line by the caller.
function deckLine(text, x, y, size) {
  ctx.fillStyle = GREY;
  ctx.font = `${size}px 'Noto Serif', serif`;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillText(text, x, y);
}

// Depth of the sea band at the bottom of the lead illustration.
const SEA_DEPTH = 46;

// A row of dark skyline towers standing in the sea band.
function drawSkyline(x, y, w, h) {
  ctx.fillStyle = "#3d4a55";
  const towers = [[0, 62, 52, 66], [56, 44, 40, 84], [100, 70, 60, 58], [164, 38, 34, 90], [202, 58, 58, 70], [264, 48, 44, 80], [312, 66, 56, 62], [372, 40, 38, 88], [414, 60, 52, 68], [470, 46, 44, 82], [518, 64, 66, 64]];
  for (const [dx, top, tw, th] of towers) {
    ctx.fillRect(x + dx, y + h - SEA_DEPTH - th + 22, tw, th);
  }
}

// A small quadcopter drone, drawn from its centre point.
function drawDrone(cx, cy) {
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx - 52, cy - 14); ctx.lineTo(cx + 52, cy - 14);
  ctx.moveTo(cx - 52, cy + 14); ctx.lineTo(cx + 52, cy + 14);
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 34, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#7a7f85";
  for (const [rx, ry] of [[-52, -14], [52, -14], [-52, 14], [52, 14]]) {
    ctx.beginPath();
    ctx.ellipse(cx + rx, cy + ry, 20, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = RED;
  ctx.beginPath();
  ctx.arc(cx + 30, cy + 4, 4, 0, Math.PI * 2);
  ctx.fill();
}

// Small wave band, used by the lead art and the tanker art.
function waves(x, y, w, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    const wy = y + i * 11;
    for (let px = 0; px <= w; px += 16) {
      const yy = wy + (px % 32 === 0 ? -3 : 3);
      if (px === 0) ctx.moveTo(x + px, yy); else ctx.lineTo(x + px, yy);
    }
    ctx.stroke();
  }
}

// ---------- paper ----------
ctx.fillStyle = PAPER;
ctx.fillRect(0, 0, W, H);

// ---------- masthead ----------
hrule(36, 26, 952, 4);
hrule(36, 34, 952, 1);
ctx.fillStyle = INK;
ctx.font = "bold 76px 'Noto Serif', serif";
ctx.textAlign = "center";
ctx.textBaseline = "top";
ctx.fillText("THE WORLD TODAY", W / 2, 48);
ctx.font = "bold 25px 'Noto Sans', sans-serif";
ctx.fillText("FRIDAY, 27 NOVEMBER 2026", W / 2, 138);
ctx.font = "15px 'Noto Sans', sans-serif";
ctx.fillStyle = GREY;
ctx.fillText("ONE DAY  ·  ONE PAGE  ·  THE WORLD IN BRIEF", W / 2, 168);
hrule(36, 194, 952, 3);
hrule(36, 200, 952, 1);

// ---------- LEAD: drone strike in Kuwait ----------
const LX = 36;
const LW = 584;
kicker("MIDDLE EAST  —  LEAD STORY", LX, 216);
const leadHeadH = headline(
  "DRONE STRIKE KILLS TWO ITALIANS IN KUWAIT",
  LX, 242, LW, 46
);
deck(
  "Kuwait blames an Iranian drone; Tehran denies it.",
  LX, 242 + leadHeadH + 8, LW, 19
);

// Lead illustration: drone over a Gulf skyline and sea.
const IX = LX, IY = 438, IW = 584, IH = 128;
const sky = ctx.createLinearGradient(0, IY, 0, IY + IH);
sky.addColorStop(0, "#bcd7e8");
sky.addColorStop(1, "#eef3f6");
ctx.fillStyle = sky;
ctx.fillRect(IX, IY, IW, IH);
// sun
ctx.fillStyle = "#e8b64c";
ctx.beginPath();
ctx.arc(IX + 500, IY + 34, 24, 0, Math.PI * 2);
ctx.fill();
// skyline silhouettes
drawSkyline(IX, IY, IW, IH);
// sea
ctx.fillStyle = "#2e6f8e";
ctx.fillRect(IX, IY + IH - SEA_DEPTH, IW, SEA_DEPTH);
waves(IX, IY + IH - 36, IW, "#bcd7e8");
// drone
drawDrone(IX + 290, IY + 62);
// caption
ctx.fillStyle = GREY;
ctx.font = "italic 15px 'Noto Serif', serif";
ctx.textAlign = "left";
ctx.textBaseline = "top";
ctx.fillText("A drone over the Gulf coast. Kuwait blamed Iran; Iran denied it.", IX, IY + IH + 8);

// ---------- right column: stories 2 and 3 ----------
// Each story gets a fixed 190px slot: kicker, 3-line headline,
// one short deck line, and a small illustration. No overlap.
const RX = 656;
const RW = 332;

function rightStory(y, kick, head, sub, drawArt) {
  kicker(kick, RX, y);
  const hh = headline(head, RX, y + 26, RW, 24);
  deckLine(sub, RX, y + 26 + hh + 6, 15);
  drawArt(RX, y + 26 + hh + 6 + 24, 110, 52);
}

// Story 2 — Gaza: city blocks under smoke.
rightStory(216, "GAZA", "HAMAS WEIGHS RESPONSE AS ISRAEL KILLS 10 IN GAZA",
  "Hamas says it is weighing its answer.",
  (x, y, w, h) => {
    ctx.fillStyle = "#8a8f94";
    ctx.fillRect(x, y + 16, 24, h - 16);
    ctx.fillRect(x + 30, y + 5, 24, h - 5);
    ctx.fillStyle = "#6b6f74";
    ctx.beginPath();
    ctx.moveTo(x + 60, y + 20); ctx.lineTo(x + 86, y + 20);
    ctx.lineTo(x + 86, y + h); ctx.lineTo(x + 60, y + h);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#9aa0a6";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 4, y + 6); ctx.quadraticCurveTo(x + 28, y - 6, x + 50, y + 8);
    ctx.stroke();
  });
hrule(RX, 406, RW, 1);

// Story 3 — US storm: cloud, rain and a red umbrella.
rightStory(414, "UNITED STATES", "STORM POSTPONES MACY'S PARADE FOR FIRST TIME",
  "The 100th parade is delayed; power is out.",
  (x, y, w, h) => {
    ctx.fillStyle = "#5c6b7a";
    ctx.beginPath();
    ctx.arc(x + 26, y + 18, 15, 0, Math.PI * 2);
    ctx.arc(x + 46, y + 13, 18, 0, Math.PI * 2);
    ctx.arc(x + 66, y + 19, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#7fa3c4";
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(x + 12 + i * 16, y + 36);
      ctx.lineTo(x + 7 + i * 16, y + 48);
      ctx.stroke();
    }
    ctx.fillStyle = RED;
    ctx.beginPath();
    ctx.arc(x + 46, y + 38, 12, Math.PI, 0);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + 46, y + 38); ctx.lineTo(x + 46, y + 50); ctx.stroke();
  });

// ---------- bottom row: stories 4, 5, 6, 7 ----------
// Four columns, each 226 wide, from y=632 to the footer rule at 962.
hrule(36, 612, 952, 3);
const BY = 632;
const COLW = 226;
const CGAP = 16;

function bottomStory(cx, kick, head, sub, drawArt) {
  kicker(kick, cx, BY);
  drawArt(cx, BY + 26, COLW, 118);
  const hh = headline(head, cx, BY + 26 + 118 + 10, COLW, 22);
  deck(sub, cx, BY + 26 + 118 + 10 + hh + 6, COLW, 16);
}

// Story 4 — UK migration: falling bar chart.
bottomStory(36, "BRITAIN", "UK NET MIGRATION FALLS TO LOWEST SINCE 1997",
  "Arrivals minus departures hit a near 30-year low, figures show.",
  (x, y, w, h) => {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y + h - 4); ctx.lineTo(x + w, y + h - 4);
    ctx.moveTo(x, y); ctx.lineTo(x, y + h - 4);
    ctx.stroke();
    const bars = [52, 44, 34, 24, 14];
    ctx.fillStyle = BLUE;
    bars.forEach((bh, i) => {
      ctx.fillRect(x + 8 + i * 18, y + h - 4 - bh, 13, bh);
    });
    ctx.strokeStyle = RED;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 10, y + 6); ctx.lineTo(x + 88, y + 40);
    ctx.stroke();
    ctx.fillStyle = RED;
    ctx.beginPath();
    ctx.moveTo(x + 88, y + 40); ctx.lineTo(x + 78, y + 38); ctx.lineTo(x + 86, y + 48);
    ctx.closePath(); ctx.fill();
  });

// Story 5 — Chess: a small board with two pieces.
bottomStory(36 + COLW + CGAP, "SPORT — CHESS", "GUKESH AND SINDAROV DRAW MARATHON GAME",
  "Nothing separates the two after three games of the world title match.",
  (x, y, w, h) => {
    const s = 28;
    const bx = x + (w - s * 4) / 2;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? "#e8dcc0" : INK;
        ctx.fillRect(bx + c * s, y + r * s, s, s);
      }
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, y, s * 4, s * 4);
    ctx.fillStyle = "#f8f3e6";
    ctx.beginPath(); ctx.arc(bx + 14, y + 14, 10, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(bx + 98, y + 98, 10, 0, Math.PI * 2); ctx.fill();
  });

// Story 6 — Ibiza tanker: a capsized hull in the sea.
bottomStory(36 + 2 * (COLW + CGAP), "SPAIN", "TANKER CAPSIZES OFF IBIZA; ONE DEAD, OIL SPILL FEARED",
  "Spain races to stop oil reaching shore after the diesel ship goes down.",
  (x, y, w, h) => {
    ctx.fillStyle = "#bcd7e8";
    ctx.fillRect(x, y, w, 56);
    ctx.fillStyle = "#2e6f8e";
    ctx.fillRect(x, y + 56, w, h - 56);
    ctx.save();
    ctx.translate(x + w / 2, y + 52);
    ctx.rotate(-0.5);
    ctx.fillStyle = "#8c2f2f";
    ctx.fillRect(-60, -11, 120, 22);
    ctx.fillStyle = INK;
    ctx.fillRect(-60, -11, 120, 5);
    ctx.restore();
    ctx.fillStyle = "#1a1a1a";
    ctx.beginPath();
    ctx.ellipse(x + w / 2 + 26, y + h - 14, 58, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    waves(x, y + 76, w, "#bcd7e8");
  });

// Story 7 — Ebola: a red virus and a clinic cross.
bottomStory(36 + 3 * (COLW + CGAP), "HEALTH — CONGO", "EBOLA IN CONGO PASSES 12,000 CASES",
  "Unrest forces responders to leave as the epidemic keeps growing.",
  (x, y, w, h) => {
    const cx0 = x + 70, cy0 = y + 52;
    ctx.strokeStyle = "#7a1f2b";
    ctx.lineWidth = 3;
    for (let a = 0; a < 10; a++) {
      const ang = (a / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx0 + Math.cos(ang) * 24, cy0 + Math.sin(ang) * 24);
      ctx.lineTo(cx0 + Math.cos(ang) * 36, cy0 + Math.sin(ang) * 36);
      ctx.stroke();
      ctx.fillStyle = "#7a1f2b";
      ctx.beginPath();
      ctx.arc(cx0 + Math.cos(ang) * 39, cy0 + Math.sin(ang) * 39, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#a31621";
    ctx.beginPath(); ctx.arc(cx0, cy0, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f8f3e6";
    ctx.fillRect(x + 150, y + 20, 58, 58);
    ctx.fillStyle = "#2e7d4f";
    ctx.fillRect(x + 174, y + 31, 11, 36);
    ctx.fillRect(x + 163, y + 42, 33, 11);
  });

// ---------- footer ----------
hrule(36, 962, 952, 2);
ctx.fillStyle = GREY;
ctx.font = "14px 'Noto Sans', sans-serif";
ctx.textAlign = "center";
ctx.textBaseline = "top";
ctx.fillText(
  "THE WORLD TODAY  ·  FRIDAY, 27 NOVEMBER 2026  ·  SOURCES: THE NEW YORK TIMES · BBC · REUTERS · NDTV",
  W / 2, 976
);

// ---------- write ----------
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.png");
writeFileSync(outPath, canvas.toBuffer("image/png"));
console.log("wrote " + outPath);
