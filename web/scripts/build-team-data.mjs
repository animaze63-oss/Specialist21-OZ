// Build-time step: read the expert team from this repo and write two generated files.
//   src/generated/roster.json      -> what the browser needs (names, personas, models). No prompts.
//   server/team.generated.json     -> what the Netlify Function needs (prompts, skills, knowledge, docs).
//
// Sources: .claude/agents/*.md, .claude/skills/*/SKILL.md, knowledge/<agent>/**, the docs/*.md
// files each agent cites, and the team-wide rules in CLAUDE.md.
// It never reads tests/ (answer keys, off-limits to agents by team rule 6).

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const webDir = path.resolve(here, "..");
const repo = path.resolve(webDir, "..");

const read = (p) => fs.readFileSync(p, "utf8");
const rel = (p) => path.relative(repo, p).split(path.sep).join("/");
const TEXT_EXT = new Set([".md", ".txt", ".json", ".csv", ".yaml", ".yml", ".tsv"]);

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))
    .flatMap((e) => {
      const p = path.join(dir, e.name);
      if (e.name.startsWith(".")) return [];
      return e.isDirectory() ? walk(p) : [p];
    });
}

// Minimal frontmatter parser for the fields this project uses.
function parseFrontmatter(text, file) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!m) throw new Error(`No frontmatter in ${file}`);
  const fm = {};
  let listKey = null;
  for (const line of m[1].split("\n")) {
    const item = line.match(/^\s+-\s+(.+)$/);
    if (item && listKey) {
      fm[listKey].push(item[1].trim());
      continue;
    }
    const kv = line.match(/^([A-Za-z_]+):\s*(.*)$/);
    if (!kv) continue;
    let value = kv[2].trim();
    if (value === "") {
      fm[kv[1]] = [];
      listKey = kv[1];
      continue;
    }
    listKey = null;
    if (/^".*"$/.test(value)) value = JSON.parse(value);
    fm[kv[1]] = value;
  }
  return { fm, body: text.slice(m[0].length).trim() };
}

const pick = (body, re) => (body.match(re)?.[1] ?? "").trim();

const GROUPS = {
  B: "Marketing & branding",
  S: "Firm strategy & growth",
  T: "Technical",
  O: "Operations & people",
  F: "Finance",
  L: "Legal, compliance & ethics",
};

// ---- Skills
const skills = {};
for (const dir of fs.readdirSync(path.join(repo, ".claude/skills")).sort()) {
  const file = path.join(repo, ".claude/skills", dir, "SKILL.md");
  if (!fs.existsSync(file)) continue;
  const { fm, body } = parseFrontmatter(read(file), file);
  skills[fm.name ?? dir] = { description: fm.description ?? "", body };
}

// ---- Agents
const docs = {};
const agents = [];
const agentDir = path.join(repo, ".claude/agents");
for (const name of fs.readdirSync(agentDir).filter((f) => f.endsWith(".md")).sort()) {
  const file = path.join(agentDir, name);
  const { fm, body } = parseFrontmatter(read(file), file);
  const id = pick(body, /roster ID ([A-Z]\d+)/);
  const knowledge = walk(path.join(repo, "knowledge", fm.name))
    .filter((p) => TEXT_EXT.has(path.extname(p).toLowerCase()))
    .map((p) => ({ path: rel(p), content: read(p) }));
  const docRefs = [...new Set(body.match(/docs\/[\w.-]+\.md/g) ?? [])].filter((d) =>
    fs.existsSync(path.join(repo, d)),
  );
  for (const d of docRefs) docs[d] ??= read(path.join(repo, d));
  for (const s of fm.skills ?? []) {
    if (!skills[s]) throw new Error(`${fm.name} uses unknown skill ${s}`);
  }
  agents.push({
    name: fm.name,
    title: pick(body, /^# (.+)$/m).replace(/^Orchestrator: /, ""),
    id: id || null,
    group: id ? GROUPS[id[0]] : "Team leads",
    description: fm.description ?? "",
    model: fm.model ?? "sonnet",
    color: fm.color ?? null,
    persona: {
      name: pick(body, /\*\*Name:\*\*\s*([^.\n]+)/),
      voice: pick(body, /\*\*Voice:\*\*\s*(.+)/),
      style: pick(body, /\*\*Working style:\*\*\s*(.+)/),
    },
    skills: fm.skills ?? [],
    docs: docRefs,
    knowledge,
    prompt: body,
  });
}

if (!agents.some((a) => a.name === "orchestrator")) throw new Error("orchestrator agent missing");

// Team-wide rules from CLAUDE.md (rule 6 is about tests/, which the web app never ships).
const claudeMd = read(path.join(repo, "CLAUDE.md"));
const teamRules = pick(claudeMd, /## Team-wide rules[^\n]*\n([\s\S]*?)\n## /);

// ---- Write outputs
const roster = agents.map(({ prompt, knowledge, ...a }) => ({
  ...a,
  knowledgeFiles: knowledge.map((k) => k.path),
}));
const out = (p, data) => {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(data, null, 1) + "\n");
};
out(path.join(webDir, "src/generated/roster.json"), roster);
out(path.join(webDir, "server/team.generated.json"), { agents, skills, docs, teamRules });

console.log(
  `team data: ${agents.length} agents, ${Object.keys(skills).length} skills, ` +
    `${Object.keys(docs).length} docs, ${agents.reduce((n, a) => n + a.knowledge.length, 0)} knowledge files`,
);
