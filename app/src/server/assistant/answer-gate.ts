import definitions from "../../../../infra/aws/harness/config/tools.json" with { type: "json" };

const names = definitions.map(tool => tool.name);
function candidate(text: string) {
  return text.trim().replace(/^`{1,3}/, "").replace(/^(?:json|python|javascript|typescript)\s*\n/i, "").replace(/`{1,3}$/, "").replace(/^@/, "").trim().toLowerCase();
}
export function isInternalToolReply(text: string): boolean {
  const value = candidate(text);
  return names.some(name => value === name || (value.startsWith(name) && /^[\s({:;.]/.test(value.slice(name.length))) ||
    (value.includes("_") && value.length >= 5 && name.startsWith(value)));
}
function mayBeToolReply(text: string) {
  const value = candidate(text);
  if (!value || /^\s*```[^\n]*$/.test(text)) return true;
  return names.some(name => name.startsWith(value) || value.startsWith(name));
}

/** Only a possible tool-name prefix is buffered; ordinary prose streams immediately. */
export function createAnswerGate(onText: (text: string) => void, holdUntilRead = false) {
  let buffered = "", released = false;
  return {
    push(text: string) {
      if (released) { onText(text); return; }
      buffered += text;
      if (!holdUntilRead && !mayBeToolReply(buffered)) { released = true; onText(buffered); buffered = ""; }
    },
    finish() {
      if (released) return false;
      const internal = isInternalToolReply(buffered);
      if (!internal && !holdUntilRead && buffered) onText(buffered);
      return internal;
    },
  };
}
