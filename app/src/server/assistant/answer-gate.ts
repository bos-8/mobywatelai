import definitions from "../../../../infra/aws/harness/config/tools.json" with { type: "json" };

const names = definitions.map(tool => tool.name);
const longestName = Math.max(...names.map(name => name.length));
const toolPattern = new RegExp(`(^|[^\\p{L}\\p{N}_])@?(?:${names.join("|")})(?=$|[^\\p{L}\\p{N}_])`, "iu");
function internalStart(text: string) { const match = toolPattern.exec(text); return match ? match.index + match[1].length : -1; }
function candidate(text: string) {
  return text.trim().replace(/^`{1,3}/, "").replace(/^(?:json|python|javascript|typescript)\s*\n/i, "").replace(/`{1,3}$/, "").replace(/^@/, "").trim().toLowerCase();
}
export function isInternalToolReply(text: string): boolean {
  const value = candidate(text);
  if (internalStart(value) >= 0) return true;
  const tail = /(?:^|[^\p{L}\p{N}_])([a-z][a-z0-9_]+)\s*$/iu.exec(value)?.[1] ?? "";
  if (tail.includes("_") && tail.length >= 5 && names.some(name => name.startsWith(tail))) return true;
  return names.some(name => value === name || (value.startsWith(name) && /^[\s({:;.]/.test(value.slice(name.length))) ||
    (value.includes("_") && value.length >= 5 && name.startsWith(value)));
}
function mayBeToolReply(text: string) {
  const value = candidate(text);
  if (!value || /^\s*```[^\n]*$/.test(text)) return true;
  return names.some(name => name.startsWith(value) || value.startsWith(name));
}

function safePrefixLength(text: string) {
  for (let start = Math.max(0, text.length - longestName - 1); start < text.length; start++) {
    if (start > 0 && /[\p{L}\p{N}_]/u.test(text[start - 1])) continue;
    const suffix = text.slice(start).replace(/^@/, "").toLowerCase();
    if (suffix && names.some(name => name.startsWith(suffix))) return start;
  }
  return text.length;
}

/** Buffer only a possible tool-name suffix, including after prose; never execute model-produced code. */
export function createAnswerGate(onText: (text: string) => void, holdUntilRead = false) {
  let buffered = "", released = false, blocked = false;
  const release = (text: string) => { if (text) { released = true; onText(text); } };
  return {
    push(text: string) {
      if (blocked) return;
      buffered += text;
      const internal = internalStart(buffered);
      if (internal >= 0) {
        const prefix = buffered.slice(0, internal);
        if (!holdUntilRead && (released || candidate(prefix))) release(prefix);
        buffered = ""; blocked = true; return;
      }
      if (holdUntilRead || !released && mayBeToolReply(buffered)) return;
      const length = safePrefixLength(buffered);
      release(buffered.slice(0, length)); buffered = buffered.slice(length);
    },
    finish() {
      if (blocked) return true;
      const internal = isInternalToolReply(buffered);
      if (!internal && !holdUntilRead && buffered) release(buffered);
      buffered = "";
      return internal;
    },
  };
}
