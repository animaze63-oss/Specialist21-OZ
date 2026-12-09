#!/usr/bin/env python3
"""Validate the expert team: agent and skill frontmatter, skill wiring, orchestrator roster.

Usage: python3 scripts/validate_team.py   (run from the project root)
Requires PyYAML if available; falls back to a minimal parser otherwise.
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AGENTS = os.path.join(ROOT, ".claude", "agents")
SKILLS = os.path.join(ROOT, ".claude", "skills")
COLORS = {"red", "blue", "green", "yellow", "purple", "orange", "pink", "cyan"}

try:
    import yaml
    def parse(text): return yaml.safe_load(text)
except ImportError:  # minimal fallback: key: value and "- item" lists
    import json
    def parse(text):
        out, key = {}, None
        for line in text.splitlines():
            if not line.strip(): continue
            m = re.match(r"^([A-Za-z][\w-]*):\s*(.*)$", line)
            if m:
                key, val = m.group(1), m.group(2).strip()
                if val.startswith('"'): val = json.loads(val)
                out[key] = val if val else []
            elif line.strip().startswith("- ") and isinstance(out.get(key), list):
                out[key].append(line.strip()[2:].strip())
        return out

def frontmatter(path):
    text = open(path, encoding="utf-8").read()
    if not text.startswith("---\n"):
        raise ValueError("frontmatter must start on line 1")
    end = text.find("\n---", 4)
    if end < 0: raise ValueError("unterminated frontmatter")
    return parse(text[4:end]) or {}, text

errors, warnings = [], []
skill_names = set()
for d in sorted(os.listdir(SKILLS)):
    p = os.path.join(SKILLS, d, "SKILL.md")
    if not os.path.isfile(p):
        errors.append(f"skill {d}: missing SKILL.md"); continue
    try: fm, text = frontmatter(p)
    except Exception as e: errors.append(f"skill {d}: {e}"); continue
    if fm.get("name") != d: errors.append(f"skill {d}: name '{fm.get('name')}' != folder")
    desc = fm.get("description") or ""
    if not desc: errors.append(f"skill {d}: missing description")
    if len(desc) > 1536: errors.append(f"skill {d}: description over 1536 chars")
    if text.count("\n") > 500: warnings.append(f"skill {d}: over 500 lines")
    skill_names.add(d)

agent_names, used, personas = {}, set(), {}
for f in sorted(os.listdir(AGENTS)):
    if not f.endswith(".md"): continue
    try: fm, _ = frontmatter(os.path.join(AGENTS, f))
    except Exception as e: errors.append(f"agent {f}: {e}"); continue
    n = fm.get("name")
    if not n or ":" in str(n) or str(n).startswith("-"): errors.append(f"agent {f}: bad name {n!r}"); continue
    if n in agent_names: errors.append(f"agent {f}: duplicate name {n}")
    if not fm.get("description"): errors.append(f"agent {f}: missing description")
    if fm.get("color") and fm["color"] not in COLORS: errors.append(f"agent {f}: bad color")
    sk = fm.get("skills") or []
    if len(sk) > 32: errors.append(f"agent {n}: more than 32 preloaded skills")
    for s in sk:
        if s not in skill_names: errors.append(f"agent {n}: unknown skill '{s}'")
        used.add(s)
    if fm.get("model") not in {"opus", "sonnet", "haiku", "inherit"} and not str(fm.get("model", "")).startswith("claude-"):
        errors.append(f"agent {n}: missing or unknown model {fm.get('model')!r}")
    body = open(os.path.join(AGENTS, f), encoding="utf-8").read()
    if "## Your persona" not in body: errors.append(f"agent {n}: missing persona section")
    if "Never read, search or open `tests/`" not in body: errors.append(f"agent {n}: missing the tests/ hard rule")
    if f"knowledge/{n}/" not in body: errors.append(f"agent {n}: prompt does not read knowledge/{n}/")
    if not os.path.isfile(os.path.join(ROOT, "knowledge", n, "README.md")):
        errors.append(f"agent {n}: missing knowledge/{n}/README.md")
    pm = re.search(r"\*\*Name:\*\* ([^.]+)\.", body)
    if pm:
        persona = pm.group(1).strip()
        if persona in personas: errors.append(f"agent {n}: persona name {persona} also used by {personas[persona]}")
        personas[persona] = n
    agent_names[n] = fm

for s in skill_names - used:
    warnings.append(f"skill {s}: not preloaded by any agent")

orch = agent_names.get("orchestrator")
if not orch:
    errors.append("orchestrator agent missing")
else:
    m = re.search(r"Agent\(([^)]*)\)", str(orch.get("tools", "")))
    allowed = {x.strip() for x in m.group(1).split(",")} if m else set()
    experts = set(agent_names) - {"orchestrator", "team-builder"}
    for x in sorted(experts - allowed): errors.append(f"orchestrator cannot spawn '{x}'")
    for x in sorted(allowed - set(agent_names)): errors.append(f"orchestrator lists unknown agent '{x}'")
for n, fm in agent_names.items():
    if n != "orchestrator" and "Agent" in str(fm.get("tools", "")):
        errors.append(f"agent {n}: only the orchestrator may have the Agent tool")

try:
    deny = json.load(open(os.path.join(ROOT, ".claude", "settings.json"))).get("permissions", {}).get("deny", [])
except (OSError, ValueError):
    deny = []
if "Read(./tests/**)" not in deny:
    errors.append(".claude/settings.json must deny Read(./tests/**)")

total = len(agent_names)
if not 10 <= total <= 50: errors.append(f"team size {total} outside 10–50")

for w in warnings: print("WARN ", w)
for e in errors: print("ERROR", e)
print(f"{total} agents, {len(skill_names)} skills, {len(errors)} errors, {len(warnings)} warnings")
sys.exit(1 if errors else 0)
