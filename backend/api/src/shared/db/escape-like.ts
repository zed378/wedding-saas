/**
 * Neutralise the characters `LIKE`/`ILIKE` treats as wildcards, plus the escape itself.
 *
 * Without this a search for `100%` matches every row and a search for `_` matches every
 * single-character value. Not an injection -- the value is still bound as a parameter --
 * but a literal character behaving as a pattern is a bug, and on a large table it is a
 * cheap way to force a full scan. PostgreSQL's default LIKE escape character is `\`.
 */
export function escapeLike(term: string): string {
  return term.replace(/([%_\\])/g, "\\$1");
}

/** `%term%` with the term's own wildcards escaped. */
export function containsPattern(term: string): string {
  return `%${escapeLike(term)}%`;
}
