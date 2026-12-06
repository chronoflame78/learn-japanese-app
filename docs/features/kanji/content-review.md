# Kanji content — review checklist

Lessons 1–5 were drafted by Claude (2026-12-04) without access to the books. Please
check them against your copies of Minna no Nihongo and tick each box. Fix entries
directly in `src/data/kanji/lesson-NN.json` (or ask Claude to), then run `pnpm test`.

**What to check, per lesson**

1. **Kanji book list** (`sources.book`) — *these are guesses*. The real lesson-by-lesson
   assignment of the kanji book was not available; expect kanji in the wrong lesson,
   missing, or extra.
2. **Vocabulary list** (`sources.vocab`) — kanji from words in the lesson's vocabulary,
   from memory. Closer, but check for missing or misplaced words.
3. **Vietnamese meanings** (`meaning.vi`, example `meaning.vi`) — should read naturally.
4. **Hán Việt** (`hanViet`) — written by hand (the Unihan data was unusable; see the
   design doc, decision 11).
5. **Readings** (`onyomi`, `kunyomi`) — filled from KANJIDIC2, trimmed to at most three
   each, and corrected by hand for ~80 kanji. Check that common readings aren't missing.

If a kanji moves to a different first lesson, move its entry to that lesson's file
(the data tests will say so).

## Status

| Lesson | Book list | Vocabulary list | Vietnamese | Hán Việt | Readings |
|---|---|---|---|---|---|
| 1 | ☐ | ☐ | ☐ | ☐ | ☐ |
| 2 | ☐ | ☐ | ☐ | ☐ | ☐ |
| 3 | ☐ | ☐ | ☐ | ☐ | ☐ |
| 4 | ☐ | ☐ | ☐ | ☐ | ☐ |
| 5 | ☐ | ☐ | ☐ | ☐ | ☐ |

## Drafted lists (for quick comparison with the books)

| Lesson | Kanji book (guessed) | Vocabulary |
|---|---|---|
| 1 | 一 二 三 四 五 六 七 八 九 十 円 百 千 万 | 私 先 生 教 師 学 会 社 員 銀 行 医 者 研 究 大 病 院 電 気 何 歳 失 礼 名 前 初 日 本 中 国 韓 来 |
| 2 | 日 時 土 月 火 水 木 金 曜 年 半 分 | 辞 書 雑 誌 新 聞 手 帳 刺 鉛 筆 時 計 傘 自 動 車 机 英 語 違 当 土 産 |
| 3 | 何 前 中 下 上 外 右 左 午 後 今 | 円 百 千 万 室 食 堂 事 務 所 議 受 付 部 屋 階 段 話 家 靴 売 場 地 下 洗 |
| 4 | 手 人 山 川 田 口 目 耳 足 力 | 月 火 水 木 金 曜 半 分 午 後 今 起 寝 働 休 勉 強 終 図 館 美 術 朝 昼 晩 夜 毎 昨 明 番 号 試 験 郵 便 局 |
| 5 | 私 先 生 学 大 名 本 小 男 女 子 | 一 年 人 女 帰 校 駅 飛 機 船 鉄 幹 線 転 歩 友 達 彼 族 週 去 誕 普 通 急 特 次 |
