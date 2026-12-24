// Browser side of /api/chat. No API key here: the Netlify Function holds it.
import rosterData from "./generated/roster.json";

export type RosterAgent = (typeof rosterData)[number];
export const roster: RosterAgent[] = rosterData;

export type Turn = { role: "user" | "assistant"; content: string };
export type PlanExpert = { agent: string; brief: string; label: string };
export type Plan = { framing: string; experts: PlanExpert[] };
export type StreamResult = { stopReason: string | null; model?: string };

export class ApiError extends Error {
  constructor(
    message: string,
    public status = 0,
  ) {
    super(message);
  }
}

const PASSWORD_KEY = "oz-app-password";
export const getPassword = () => sessionStorage.getItem(PASSWORD_KEY) ?? "";
export const setPassword = (p: string) => sessionStorage.setItem(PASSWORD_KEY, p);

async function post(body: object, signal?: AbortSignal): Promise<Response> {
  let res: Response;
  try {
    res = await fetch("/api/chat", {
      method: "POST",
      headers: { "content-type": "application/json", "x-app-password": getPassword() },
      body: JSON.stringify(body),
      signal,
    });
  } catch (err) {
    if (signal?.aborted) throw new ApiError("Stopped.");
    throw new ApiError("Could not reach the server. Check your connection.");
  }
  if (!res.ok) {
    let message = `Server error (${res.status}).`;
    try {
      message = (await res.json()).error ?? message;
    } catch {
      if (res.status === 404) message = "The /api/chat function was not found. Run the app with `netlify dev` or deploy it to Netlify.";
    }
    throw new ApiError(message, res.status);
  }
  return res;
}

/** POST and read a newline-delimited JSON stream of {type:"text"|"done"|"error"} events. */
export async function streamChat(
  body: object,
  onText: (text: string) => void,
  signal?: AbortSignal,
): Promise<StreamResult> {
  const res = await post(body, signal);
  const reader = res.body!.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let result: StreamResult | null = null;
  const handle = (line: string) => {
    if (!line.trim()) return;
    const event = JSON.parse(line);
    if (event.type === "text") onText(event.text);
    else if (event.type === "done") result = { stopReason: event.stop_reason, model: event.model };
    else if (event.type === "error") throw new ApiError(event.message);
  };
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      lines.forEach(handle);
    }
    handle(buffer);
  } catch (err) {
    if (signal?.aborted) throw new ApiError("Stopped.");
    throw err instanceof ApiError ? err : new ApiError("The connection dropped before the reply finished.");
  }
  if (!result) {
    throw new ApiError(
      "The reply was cut off before it finished, probably by Netlify's 60-second function limit. " +
        "Ask for a shorter answer or split the question.",
    );
  }
  return result;
}

export async function planTeam(question: string, history: Turn[], signal?: AbortSignal): Promise<Plan> {
  const res = await post({ mode: "plan", question, history }, signal);
  return res.json();
}

export function stopNote(stopReason: string | null): string | null {
  if (stopReason === "max_tokens") return "Reply reached its length limit. Ask for the rest to continue.";
  if (stopReason === "refusal") return "The model declined to answer this.";
  return null;
}
