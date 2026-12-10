// Social gestures (C.socials): what one looks like, for the doer, the target and everyone else.
import type { Rec } from "./registry.js";

export interface SocialDef extends Rec {
  /** Every way of saying it (Chinese works stuck to the name: 笑展昭). */
  words: string[];
  /** Aimed at someone: $P doer, $T target. */
  to: string;
  /** Nobody in particular. */
  alone: string;
}

/** Honorifics people stick on names: 昭哥, 展爺, 白五爺, 阿強, 老王… */
const AROUND = /^(阿|老|小)|(大哥|大俠|大爺|先生|師父|師傅|前輩|哥|爺|兄|姐|叔|伯|公|兒)$/g;

/** A name as people call it, with the honorifics off ("昭哥" -> "昭"). */
export function bareName(word: string): string {
  const w = word.trim();
  const bare = w.replace(AROUND, "");
  return bare || w;
}
