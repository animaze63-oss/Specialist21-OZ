import { useEffect, useMemo, useRef, useState } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  ApiError,
  type RosterAgent,
  type Turn,
  planTeam,
  roster,
  setPassword,
  stopNote,
  streamChat,
} from "./api";

const TEAM = "orchestrator";

type ExpertRun = { agent: string; label: string; brief: string; text: string; status: "running" | "done" | "error" };
type TeamRun = { stage: "planning" | "consulting" | "combining" | "done"; framing: string; experts: ExpertRun[] };
type Message = {
  role: "user" | "assistant";
  content: string;
  pending?: boolean;
  error?: string;
  note?: string;
  team?: TeamRun;
};
type Conversations = Record<string, Message[]>;

const STORAGE_KEY = "oz-conversations-v1";
const byName = new Map(roster.map((a) => [a.name, a]));
const MODEL_LABEL: Record<string, string> = { opus: "Opus", sonnet: "Sonnet", haiku: "Haiku" };
const GROUP_ORDER = [
  "Marketing & branding",
  "Firm strategy & growth",
  "Technical",
  "Operations & people",
  "Finance",
  "Legal, compliance & ethics",
  "Team leads",
];
const modelLabel = (m: string) => MODEL_LABEL[m] ?? m;

function loadConversations(): Conversations {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") as Conversations;
    // Drop anything left half-finished by a reload.
    for (const k of Object.keys(saved)) saved[k] = saved[k].filter((m) => !m.pending);
    return saved;
  } catch {
    return {};
  }
}

/** Completed user/assistant pairs only, so a failed turn is never sent back to Claude. */
function historyOf(messages: Message[]): Turn[] {
  const turns: Turn[] = [];
  for (let i = 0; i + 1 < messages.length; i += 2) {
    const [u, a] = [messages[i], messages[i + 1]];
    if (u.role === "user" && a.role === "assistant" && !a.error && !a.pending && a.content.trim()) {
      turns.push({ role: "user", content: u.content }, { role: "assistant", content: a.content });
    }
  }
  return turns;
}

export default function App() {
  const [selected, setSelected] = useState<string>(TEAM);
  const [conversations, setConversations] = useState<Conversations>(loadConversations);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [filter, setFilter] = useState("");
  const [needPassword, setNeedPassword] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const agent = byName.get(selected)!;
  const messages = conversations[selected] ?? [];
  const isTeam = selected === TEAM;

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
  }, [conversations]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  const groups = useMemo(() => {
    const q = filter.trim().toLowerCase();
    const map = new Map<string, RosterAgent[]>();
    for (const a of roster) {
      if (a.name === TEAM) continue;
      const hay = `${a.persona.name} ${a.title} ${a.description} ${a.id ?? ""}`.toLowerCase();
      if (q && !hay.includes(q)) continue;
      const list = map.get(a.group) ?? [];
      list.push(a);
      map.set(a.group, list);
    }
    for (const list of map.values()) list.sort((x, y) => (x.id ?? "Z").localeCompare(y.id ?? "Z", undefined, { numeric: true }));
    const order = (g: string) => {
      const i = GROUP_ORDER.indexOf(g);
      return i === -1 ? GROUP_ORDER.length : i;
    };
    return [...map.entries()].sort(([a], [b]) => order(a) - order(b));
  }, [filter]);

  /** Update the last message of one conversation. */
  const patchLast = (key: string, fn: (m: Message) => Message) =>
    setConversations((all) => {
      const list = [...(all[key] ?? [])];
      list[list.length - 1] = fn(list[list.length - 1]);
      return { ...all, [key]: list };
    });

  const fail = (key: string, err: unknown) => {
    if (err instanceof ApiError && err.status === 401) setNeedPassword(true);
    const message = err instanceof Error ? err.message : String(err);
    patchLast(key, (m) => ({
      ...m,
      pending: false,
      error: message,
      team: m.team && {
        ...m.team,
        experts: m.team.experts.map((e) => (e.status === "running" ? { ...e, status: "error" } : e)),
      },
    }));
  };

  async function askAgent(key: string, text: string, prior: Message[], signal: AbortSignal) {
    const turns: Turn[] = [...historyOf(prior), { role: "user", content: text }];
    const result = await streamChat(
      { mode: "agent", agent: key, messages: turns },
      (chunk) => patchLast(key, (m) => ({ ...m, content: m.content + chunk })),
      signal,
    );
    patchLast(key, (m) => ({ ...m, pending: false, note: stopNote(result.stopReason) ?? undefined }));
  }

  async function askTeam(text: string, prior: Message[], signal: AbortSignal) {
    const history = historyOf(prior);
    const setTeam = (fn: (t: TeamRun) => TeamRun) => patchLast(TEAM, (m) => ({ ...m, team: fn(m.team!) }));

    const plan = await planTeam(text, history, signal);
    setTeam(() => ({
      stage: "consulting",
      framing: plan.framing,
      experts: plan.experts.map((e) => ({ ...e, text: "", status: "running" })),
    }));

    const setExpert = (name: string, fn: (e: ExpertRun) => ExpertRun) =>
      setTeam((t) => ({ ...t, experts: t.experts.map((e) => (e.agent === name ? fn(e) : e)) }));

    const answers = await Promise.all(
      plan.experts.map(async (e) => {
        let full = "";
        try {
          await streamChat(
            { mode: "expert", agent: e.agent, question: text, brief: e.brief, history },
            (chunk) => {
              full += chunk;
              setExpert(e.agent, (x) => ({ ...x, text: x.text + chunk }));
            },
            signal,
          );
          setExpert(e.agent, (x) => ({ ...x, status: "done" }));
          return { agent: e.agent, text: full };
        } catch (err) {
          if (signal.aborted) throw err;
          setExpert(e.agent, (x) => ({ ...x, status: "error", text: x.text || (err as Error).message }));
          return null;
        }
      }),
    );
    const usable = answers.filter((a): a is { agent: string; text: string } => !!a && a.text.trim() !== "");
    if (usable.length === 0) throw new ApiError("None of the experts could answer. Try again.");

    setTeam((t) => ({ ...t, stage: "combining" }));
    const result = await streamChat(
      { mode: "synthesize", question: text, framing: plan.framing, answers: usable, history },
      (chunk) => patchLast(TEAM, (m) => ({ ...m, content: m.content + chunk })),
      signal,
    );
    setTeam((t) => ({ ...t, stage: "done" }));
    patchLast(TEAM, (m) => ({ ...m, pending: false, note: stopNote(result.stopReason) ?? undefined }));
  }

  async function send() {
    const text = draft.trim();
    if (!text || busy) return;
    const key = selected;
    const prior = messages;
    const assistant: Message = { role: "assistant", content: "", pending: true };
    if (key === TEAM) assistant.team = { stage: "planning", framing: "", experts: [] };
    setConversations((all) => ({ ...all, [key]: [...prior, { role: "user", content: text }, assistant] }));
    setDraft("");
    setBusy(key);
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      if (key === TEAM) await askTeam(text, prior, controller.signal);
      else await askAgent(key, text, prior, controller.signal);
    } catch (err) {
      fail(key, err);
    } finally {
      setBusy(null);
      abortRef.current = null;
    }
  }

  const choose = (name: string) => {
    setSelected(name);
    setSidebarOpen(false);
  };

  return (
    <div className={`app ${sidebarOpen ? "sidebar-open" : ""}`}>
      <aside className="sidebar" aria-label="Experts">
        <div className="brand">
          <span className="logo">OZ</span>
          <div>
            <strong>Specialist21-OZ</strong>
            <small>Talk to your experts</small>
          </div>
        </div>

        <button className={`team-button ${isTeam ? "active" : ""}`} onClick={() => choose(TEAM)}>
          <span className="team-title">Ask the whole team</span>
          <span className="team-sub">
            Routed by {byName.get(TEAM)!.persona.name}, {byName.get(TEAM)!.title} ·{" "}
            <ModelBadge model={byName.get(TEAM)!.model} />
          </span>
        </button>

        <input
          className="search"
          type="search"
          placeholder="Find an expert…"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />

        <nav className="agent-list">
          {groups.map(([group, list]) => (
            <section key={group}>
              <h3>{group}</h3>
              {list.map((a) => (
                <button
                  key={a.name}
                  className={`agent ${selected === a.name ? "active" : ""}`}
                  onClick={() => choose(a.name)}
                  title={a.description}
                >
                  <span className="agent-top">
                    <span className="agent-name">{a.persona.name}</span>
                    <ModelBadge model={a.model} />
                  </span>
                  <span className="agent-title">
                    {a.id ? `${a.id} · ` : ""}
                    {a.title}
                  </span>
                  <span className="agent-voice">{a.persona.voice}</span>
                  {busy === a.name && <span className="dot" aria-label="answering" />}
                </button>
              ))}
            </section>
          ))}
          {groups.length === 0 && <p className="empty">No expert matches “{filter}”.</p>}
        </nav>
      </aside>

      <main className="chat">
        <header className="chat-header">
          <button className="menu" onClick={() => setSidebarOpen((o) => !o)} aria-label="Show experts">
            ☰
          </button>
          <div className="who">
            <h1>
              {isTeam ? "The whole team" : agent.persona.name}
              <span className="role">{isTeam ? ` · led by ${agent.persona.name}` : ` · ${agent.title}`}</span>
            </h1>
            <p>
              <ModelBadge model={agent.model} /> <em>{agent.persona.voice}</em> {agent.persona.style}
            </p>
          </div>
          {messages.length > 0 && (
            <button
              className="clear"
              disabled={busy === selected}
              onClick={() => setConversations((all) => ({ ...all, [selected]: [] }))}
            >
              New chat
            </button>
          )}
        </header>

        <div className="messages">
          {messages.length === 0 && <Welcome agent={agent} isTeam={isTeam} />}
          {messages.map((m, i) => (
            <MessageView key={i} message={m} agent={agent} />
          ))}
          <div ref={endRef} />
        </div>

        <form
          className="composer"
          onSubmit={(e) => {
            e.preventDefault();
            void send();
          }}
        >
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                void send();
              }
            }}
            placeholder={isTeam ? "Ask the whole team a question…" : `Message ${agent.persona.name}…`}
            rows={3}
          />
          {busy === selected ? (
            <button type="button" className="stop" onClick={() => abortRef.current?.abort()}>
              Stop
            </button>
          ) : (
            <button type="submit" disabled={!draft.trim() || busy !== null}>
              Send
            </button>
          )}
        </form>
        <p className="footnote">
          Drafts only: review everything before it is published or sent in anyone's name. Legal and financial
          answers are research-based guidance, not advice.
        </p>
      </main>

      {needPassword && (
        <PasswordDialog
          onSubmit={(p) => {
            setPassword(p);
            setNeedPassword(false);
          }}
        />
      )}
    </div>
  );
}

function ModelBadge({ model }: { model: string }) {
  return <span className={`badge model-${model}`}>{modelLabel(model)}</span>;
}

function Welcome({ agent, isTeam }: { agent: RosterAgent; isTeam: boolean }) {
  return (
    <div className="welcome">
      {isTeam ? (
        <>
          <h2>Ask the whole team</h2>
          <p>
            {agent.persona.name} frames your question, picks up to four experts, briefs them, and combines their
            answers into one recommendation. You can open each expert's answer under the reply.
          </p>
          <p className="hint">Best for broad questions that cross marketing, operations, finance and legal.</p>
        </>
      ) : (
        <>
          <h2>
            {agent.persona.name}, {agent.title}
          </h2>
          <p>{agent.description}</p>
          <dl>
            <dt>Voice</dt>
            <dd>{agent.persona.voice}</dd>
            <dt>Working style</dt>
            <dd>{agent.persona.style}</dd>
            <dt>Brain</dt>
            <dd>{modelLabel(agent.model)}</dd>
            {agent.skills.length > 0 && (
              <>
                <dt>Skills</dt>
                <dd>{agent.skills.join(", ")}</dd>
              </>
            )}
            <dt>Knowledge</dt>
            <dd>{agent.knowledgeFiles.join(", ") || "none"}</dd>
          </dl>
        </>
      )}
    </div>
  );
}

const STAGE_LABEL: Record<TeamRun["stage"], string> = {
  planning: "is choosing the experts…",
  consulting: "is consulting the experts…",
  combining: "is combining the answers…",
  done: "consulted",
};

function MessageView({ message, agent }: { message: Message; agent: RosterAgent }) {
  if (message.role === "user") {
    return <div className="msg user">{message.content}</div>;
  }
  const team = message.team;
  return (
    <div className="msg assistant">
      <div className="msg-author">{agent.persona.name}</div>
      {team && (message.pending || team.experts.length > 0) && (
        <div className="team-run">
          {(message.pending || team.stage === "done") && (
            <div className="team-stage">
              {agent.persona.name} {STAGE_LABEL[team.stage]}
              {team.stage === "done" && ` ${team.experts.map((e) => byName.get(e.agent)?.persona.name).join(", ")}`}
            </div>
          )}
          {team.framing && <p className="framing">{team.framing}</p>}
          {team.experts.map((e) => (
            <details key={e.agent} className={`expert ${e.status}`}>
              <summary>
                <span className="expert-status" />
                {e.label}
                {e.status === "running" && " · answering…"}
                {e.status === "error" && " · failed"}
              </summary>
              <p className="brief">
                <strong>Brief:</strong> {e.brief}
              </p>
              <div className="md">
                <Markdown remarkPlugins={[remarkGfm]}>{e.text || "…"}</Markdown>
              </div>
            </details>
          ))}
        </div>
      )}
      {message.content && (
        <div className="md">
          <Markdown remarkPlugins={[remarkGfm]}>{message.content}</Markdown>
        </div>
      )}
      {message.pending && !message.content && !team && <div className="typing">thinking…</div>}
      {message.note && <div className="note">{message.note}</div>}
      {message.error && <div className="error">{message.error}</div>}
    </div>
  );
}

function PasswordDialog({ onSubmit }: { onSubmit: (p: string) => void }) {
  const [value, setValue] = useState("");
  return (
    <div className="overlay">
      <form
        className="dialog"
        onSubmit={(e) => {
          e.preventDefault();
          if (value) onSubmit(value);
        }}
      >
        <h2>Password needed</h2>
        <p>This app is protected. Enter the password set in Netlify (APP_PASSWORD), then send your message again.</p>
        <input type="password" autoFocus value={value} onChange={(e) => setValue(e.target.value)} />
        <button type="submit">Continue</button>
      </form>
    </div>
  );
}
