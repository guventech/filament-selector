/**
 * Probe: run 60 job combinations (what x where x must) with default printer.
 * Usage: node scripts/probe.js
 *        node scripts/probe.js --json > before.json
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const start = html.indexOf("var MATERIALS = [");
const endMark = html.indexOf("/* ===================== UI text:");
const helpersStart = html.indexOf("function t(k)");
const helpersEnd = html.indexOf("/* worst-case temperature");
const scoringStart = html.indexOf("/* worst-case temperature");
const scoringEnd = html.indexOf("/* ===================== shareable state");
const stateBlock = html.slice(html.indexOf("var PRESETS = ["), html.indexOf("var activeFilter"));

if (start < 0 || endMark < 0 || scoringStart < 0) throw new Error("markers missing");

const logic =
  html.slice(start, endMark) +
  "\n" +
  stateBlock +
  "\n" +
  html.slice(helpersStart, helpersEnd) +
  "\n" +
  html.slice(scoringStart, scoringEnd);

const ctx = {
  Math,
  String,
  Array,
  Object,
  parseInt,
  STR: {
    en: {
      rHeat: "heat {heat}/{need}",
      rEnc: "enc",
      rNoz: "noz {max}/{req}",
      rHard: "hard",
      rDry: "dry",
      rRigid: "rigid",
      rSoft: "soft",
      rUv: "uv",
      wHeatClose: "close {heat}",
      wDry: "wdry",
      wEnc: "wenc",
      whyHeat: "h {heat}",
      whyUv: "u",
      whyUvOk: "uo",
      whyBend: "b",
      whyStrong: "s",
      whyEasy: "e",
      whyFinish: "f",
      whyCheap: "c",
      whyPrinter: "p",
    },
  },
};
vm.createContext(ctx);
vm.runInContext(logic, ctx);

const WHATS = ["model", "functional", "case", "mechanical", "flexible"];
const WHERES = ["indoor", "outdoor", "car"];
const MUSTS = ["bend", "strength", "heat", "easy"];
const presets = {
  outdoor: { what: "functional", where: "outdoor", must: "strength" },
  phone: { what: "case", where: "indoor", must: "bend" },
  car: { what: "functional", where: "car", must: "heat" },
  proto: { what: "model", where: "indoor", must: "easy" },
  grip: { what: "flexible", where: "indoor", must: "bend" },
  gear: { what: "mechanical", where: "indoor", must: "strength" },
};

function runAll(printer) {
  const rows = [];
  for (const what of WHATS) {
    for (const where of WHERES) {
      for (const must of MUSTS) {
        Object.assign(ctx.state, { what, where, must, preset: null }, printer);
        const r = ctx.ranked();
        const top = r.ok[0] || null;
        const closest =
          top ||
          r.out
            .slice()
            .sort(
              (a, b) =>
                a.ruled.length - b.ruled.length || b.score - a.score
            )[0];
        rows.push({
          what,
          where,
          must,
          okCount: r.ok.length,
          top: top ? top.m.id : null,
          closest: closest ? closest.m.id : null,
          score: closest ? closest.score : null,
        });
      }
    }
  }
  return rows;
}

const defaultPrinter = {
  enc: false,
  noz: 260,
  hard: false,
  dry: false,
  adv: false,
  partTemp: null,
};
const rows = runAll(defaultPrinter);
const noFit = rows.filter((r) => r.okCount === 0);
const presetResults = {};
for (const [k, p] of Object.entries(presets)) {
  Object.assign(ctx.state, p, defaultPrinter);
  const r = ctx.ranked();
  presetResults[k] = r.ok[0]
    ? r.ok[0].m.id
    : r.out[0]
      ? r.out[0].m.id
      : null;
}

const out = {
  materials: ctx.MATERIALS.filter((m) => !m.adv).map((m) => ({
    id: m.id,
    heat: m.heat,
    heatNote: m.heatNote || null,
    nozzle: m.nozzle,
    bed: m.bed,
  })),
  noFitCount: noFit.length,
  total: rows.length,
  presets: presetResults,
  rows,
};

if (process.argv.includes("--json")) {
  console.log(JSON.stringify(out, null, 2));
} else {
  console.log(
    "Materials heat:",
    out.materials.map((m) => m.id + ":" + m.heat).join(", ")
  );
  console.log("No-fit combinations:", out.noFitCount + "/" + out.total);
  console.log("Presets:", JSON.stringify(out.presets));
}
