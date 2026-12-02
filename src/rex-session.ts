/**
 * Naming the Rex session Pi runs in, the way Rex's hook asks Claude Code to:
 * once, after the first message, with `rex session rename`. Later titles
 * leave the Rex session alone.
 *
 * No Effect here: `index.ts` imports this module directly.
 */

/** Runs a command; Pi's `pi.exec`. */
export type Exec = (
  command: string,
  args: string[],
  options?: { timeout?: number },
) => Promise<{ code: number }>;

/** How long `rex session rename` may take. */
const RENAME_TIMEOUT_MS = 5_000;

/** Rex asks for two to four words; this is the upper bound. */
const LABEL_MAX_WORDS = 4;

/** Short English words left out of a label while enough others remain. */
const FILLER_WORDS = new Set([
  "a", "an", "the", "to", "of", "on", "in", "into", "for", "from", "with",
  "at", "by", "about", "and", "or", "my", "our", "your", "its", "is", "are",
]);

/** One word of a title in label form: `4.0.3` → `4-0-3`, `Réparer` → `reparer`. */
const labelWord = (word: string): string =>
  word
    .normalize("NFKD")
    .replace(/\p{M}+/gu, "")
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((part) => part.length > 0)
    .join("-");

/**
 * A title as a Rex session label, the form Rex's agent guidance asks for:
 * two to four lowercase words joined by hyphens (`fix-login-redirect`).
 * Filler words go first, unless that would leave fewer than two words; then
 * the first four words are kept. Undefined when the title has no letters or
 * digits.
 */
export const rexSessionLabel = (title: string): string | undefined => {
  const words = title
    .split(/\s+/u)
    .map(labelWord)
    .filter((word) => word.length > 0);
  const meaningful = words.filter((word) => !FILLER_WORDS.has(word));
  const chosen = (meaningful.length >= 2 ? meaningful : words).slice(0, LABEL_MAX_WORDS);
  return chosen.length > 0 ? chosen.join("-") : undefined;
};

/**
 * Rename the Rex session containing `block` (Pi's `REX_BLOCK`) after
 * `title`. Resolves to whether Rex accepted it; never rejects, because a
 * missing or older `rex` must not get in the way of naming the Pi session.
 */
export const renameRexSession = async (
  exec: Exec,
  block: string,
  title: string,
): Promise<boolean> => {
  const label = rexSessionLabel(title);
  if (label === undefined) return false;
  try {
    const result = await exec("rex", ["session", "rename", block, label], { timeout: RENAME_TIMEOUT_MS });
    return result.code === 0;
  } catch {
    return false;
  }
};
