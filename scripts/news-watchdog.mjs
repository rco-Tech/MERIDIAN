#!/usr/bin/env node
/**
 * Meridian newswire watchdog.
 *
 * GitHub's scheduled workflows are best-effort: slots can be delayed or
 * dropped, and a manual run is the only guaranteed refresh. This script
 * checks the *published* edition and dispatches the Pages workflow only when
 * the edition is genuinely stale and no deploy is already running.
 *
 * It uses the local `gh` login. No token is stored here.
 *
 * Usage:
 *   node scripts/news-watchdog.mjs                 # check and dispatch if stale
 *   node scripts/news-watchdog.mjs --dry-run       # report, never dispatch
 *   node scripts/news-watchdog.mjs --max-age-minutes 25
 */

import fs from "fs";
import path from "path";
import { execFileSync } from "child_process";

const argv = process.argv.slice(2);
const flag = (name, fallback) => {
  const index = argv.indexOf(name);
  return index >= 0 ? argv[index + 1] : fallback;
};

const REPO = flag("--repo", "rco-Tech/MERIDIAN");
const WORKFLOW = flag("--workflow", "pages.yml");
const REF = flag("--ref", "main");
const MAX_AGE_MIN = Number(flag("--max-age-minutes", "20"));
const COOLDOWN_MIN = Number(flag("--cooldown-minutes", "10"));
const NEWS_URL = flag("--url", "https://rco-tech.github.io/MERIDIAN/news.json");
const DRY_RUN = argv.includes("--dry-run");

const GH_CANDIDATES = [
  process.env.GH_BIN,
  "C:\\Program Files\\GitHub CLI\\gh.exe",
  path.join(process.env.LOCALAPPDATA || "", "GitHubCLI", "bin", "gh.exe"),
  "gh"
];
const GH = GH_CANDIDATES.find((candidate) => candidate && (candidate === "gh" || fs.existsSync(candidate))) || "gh";

const logDir = path.join(process.env.LOCALAPPDATA || process.env.TEMP || ".", "Meridian");
const logFile = path.join(logDir, "news-watchdog.log");
fs.mkdirSync(logDir, { recursive: true });

function log(message) {
  const line = `${new Date().toISOString()} ${message}`;
  console.log(line);
  try {
    fs.appendFileSync(logFile, line + "\n", "utf8");
  } catch {
    // The log is best-effort; never fail the watchdog over it.
  }
}

function gh(args) {
  return execFileSync(GH, args, {
    encoding: "utf8",
    timeout: 30000,
    windowsHide: true
  }).trim();
}

async function main() {
  try {
    const response = await fetch(`${NEWS_URL}?watchdog=${Date.now()}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(15000)
    });
    if (!response.ok) throw new Error(`news.json returned HTTP ${response.status}`);
    const data = await response.json();
    const updated = new Date(data.updated);
    if (isNaN(updated.getTime())) throw new Error("news.json has no valid updated timestamp");

    const ageMinutes = Math.max(0, (Date.now() - updated.getTime()) / 60000);
    log(`edition ${data.updated} is ${ageMinutes.toFixed(1)} min old`);

    if (ageMinutes <= MAX_AGE_MIN) {
      log("fresh; no dispatch");
      return;
    }

    let runs = [];
    try {
      runs = JSON.parse(gh([
        "run", "list",
        "--repo", REPO,
        "--workflow", WORKFLOW,
        "--limit", "10",
        "--json", "databaseId,status,conclusion,createdAt,event"
      ]));
    } catch (error) {
      log(`could not read run history: ${error.message}`);
    }

    const active = runs.find((run) =>
      ["queued", "in_progress", "waiting", "requested", "pending"].includes(run.status)
    );
    if (active) {
      log(`run ${active.databaseId} is ${active.status}; no dispatch`);
      return;
    }

    const cooldownMs = COOLDOWN_MIN * 60000;
    const recent = runs.find((run) => Date.now() - new Date(run.createdAt).getTime() < cooldownMs);
    if (recent) {
      log(`run ${recent.databaseId} started ${recent.createdAt}; inside cooldown, no dispatch`);
      return;
    }

    if (DRY_RUN) {
      log(`stale (over ${MAX_AGE_MIN} min); would dispatch ${WORKFLOW}`);
      return;
    }

    gh(["workflow", "run", WORKFLOW, "--repo", REPO, "--ref", REF]);
    log(`stale; dispatched ${WORKFLOW} on ${REF}`);
  } catch (error) {
    log(`ERROR ${error.message}`);
    process.exitCode = 1;
  }
}

main();
