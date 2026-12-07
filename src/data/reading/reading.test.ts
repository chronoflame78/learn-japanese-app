import { LOCALES } from "../../types/i18n";
import { READING_LEVELS } from "../../types/reading";
import {
  KANJI_RE,
  PUNCTUATION_ROMAJI,
  allowedChars,
  hasWritten,
  isPunctuation,
  okuriganaMatches,
} from "../../lib/reading";
import { PASSAGES } from "./index";

describe("reading passages data", () => {
  it("has passages", () => {
    expect(PASSAGES.length).toBeGreaterThan(0);
  });

  it("has unique IDs that name their level", () => {
    const ids = PASSAGES.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const p of PASSAGES) {
      expect(READING_LEVELS).toContain(p.level);
      expect(p.id).toMatch(/^reading-(hiragana-1|hiragana-2|katakana|mixed)-[a-z0-9-]+$/);
      expect(p.id.startsWith(`reading-${p.level}-`)).toBe(true);
    }
  });

  it("has both locales, non-empty, for titles and meanings", () => {
    for (const p of PASSAGES) {
      const texts = [p.title, ...p.sentences.map((s) => s.meaning)];
      for (const text of texts) {
        for (const locale of LOCALES) expect(text[locale].trim(), `${p.id} ${locale}`).not.toBe("");
      }
    }
  });

  it("has at least one word in every sentence", () => {
    for (const p of PASSAGES) {
      expect(p.sentences.length, p.id).toBeGreaterThan(0);
      for (const s of p.sentences) expect(s.tokens.some((t) => !isPunctuation(t)), p.id).toBe(true);
    }
  });

  it("uses only the characters its level allows (so no kanji)", () => {
    for (const p of PASSAGES) {
      const allowed = allowedChars(p.level);
      for (const s of p.sentences) {
        for (const t of s.tokens) {
          for (const ch of t.kana) expect(allowed.has(ch), `${p.id}: "${ch}" in ${t.kana}`).toBe(true);
        }
      }
    }
  });

  it("writes romaji as Hepburn letters, and punctuation by the fixed table", () => {
    for (const p of PASSAGES) {
      for (const s of p.sentences) {
        for (const t of s.tokens) {
          if (isPunctuation(t)) expect(t.romaji, p.id).toBe(PUNCTUATION_ROMAJI[t.kana]);
          else expect(t.romaji, `${p.id}: ${t.kana}`).toMatch(/^[A-Za-zāēīōūĀĒĪŌŪ']+$/);
        }
      }
    }
  });

  it("writes kanji spellings only on words, with kanji, matching the kana", () => {
    const allowed = /^[\p{Script=Han}々\p{Script=Hiragana}\p{Script=Katakana}ー]+$/u;
    for (const p of PASSAGES) {
      for (const s of p.sentences) {
        for (const t of s.tokens) {
          if (t.written === undefined) continue;
          const where = `${p.id}: ${t.kana} → ${t.written}`;
          expect(isPunctuation(t), where).toBe(false);
          expect(t.written, where).not.toBe(t.kana);
          expect(t.written, where).toMatch(allowed);
          expect(KANJI_RE.test(t.written), where).toBe(true);
          expect(okuriganaMatches(t.written, t.kana), where).toBe(true);
        }
      }
    }
  });

  it("gives every non-katakana passage a kanji version", () => {
    for (const p of PASSAGES) expect(hasWritten(p), p.id).toBe(p.level !== "katakana");
  });

  it("level hiragana-1 excludes small kana", () => {
    const allowed = allowedChars("hiragana-1");
    for (const ch of "ゃゅょっアー") expect(allowed.has(ch)).toBe(false);
    expect(allowed.has("が")).toBe(true);
  });
});
