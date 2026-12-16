/** Plain text from the HTML that the Wikimedia Commons API returns for authors and licences. */

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', nbsp: " " };

export function plainText(html) {
  return (
    (html ?? "")
      // Templates can embed <style> blocks and hidden copies of a name; drop their contents, not just the tags.
      .replace(/<(style|script)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
      .replace(/<(\w+)\b[^>]*display:\s*none[^>]*>[^<]*<\/\1>/gi, "")
      .replace(/<[^>]*>/g, "")
      .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
      .replace(/&(\w+);/g, (entity, name) => ENTITIES[name] ?? entity)
      .replace(/\s+/g, " ")
      .trim()
  );
}

/** The author to credit, without wiki noise; "未具名" when Commons names nobody. */
export function authorName(html) {
  const name = plainText(html)
    .replace(/\s*\((talk|Diskussion|discussion)\)/gi, "")
    .replace(/\s*\(see File:[^)]*\)/gi, "")
    .replace(/\s*Contact email:.*$/i, "")
    .replace(/[\s,]+$/, "")
    .replace(/\)\.$/, ")");
  return !name || /^Unknown author/i.test(name) ? "未具名" : name;
}

/** Markup, CSS or an address left in text that the site shows as it is. */
export const looksLikeMarkup = (text) =>
  /[<>{}]|&#?\w+;|\.mw-|[\w-]+:\s*[\w#.%-]+;|https?:|\[\[|@/.test(text) || text.length > 120;
