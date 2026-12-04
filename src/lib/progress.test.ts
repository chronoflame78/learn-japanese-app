import { countKnown, isKnown, itemStatus, pickWeighted, recordAnswer } from "./progress";
import { createRng } from "./shuffle";

describe("progress", () => {
  it("a correct answer increments correct and streak", () => {
    expect(recordAnswer(undefined, true, 100)).toEqual({ correct: 1, wrong: 0, streak: 1, lastSeen: 100 });
  });

  it("a wrong answer resets the streak", () => {
    const p = recordAnswer({ correct: 5, wrong: 0, streak: 5, lastSeen: 1 }, false, 2);
    expect(p).toEqual({ correct: 5, wrong: 1, streak: 0, lastSeen: 2 });
  });

  it("is known at a streak of 3", () => {
    let p = recordAnswer(undefined, true, 1);
    p = recordAnswer(p, true, 2);
    expect(isKnown(p)).toBe(false);
    p = recordAnswer(p, true, 3);
    expect(isKnown(p)).toBe(true);
    expect(itemStatus(p)).toBe("known");
    expect(itemStatus(undefined)).toBe("unseen");
    expect(itemStatus(recordAnswer(undefined, false, 1))).toBe("learning");
  });

  it("countKnown counts only known items", () => {
    expect(countKnown(["a", "b"], { a: { correct: 3, wrong: 0, streak: 3, lastSeen: 0 } })).toBe(1);
  });

  it("pickWeighted returns distinct items and favours weak ones", () => {
    const items = Array.from({ length: 10 }, (_, i) => ({ id: `k${i}` }));
    const progress = { k0: { correct: 0, wrong: 20, streak: 0, lastSeen: 0 } };
    let weakPicked = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const picked = pickWeighted(items, progress, 3, createRng(seed));
      expect(new Set(picked.map((p) => p.id)).size).toBe(3);
      if (picked.some((p) => p.id === "k0")) weakPicked++;
    }
    // Uniform would pick k0 ~30% of the time; weighted 20:1 should be far higher.
    expect(weakPicked).toBeGreaterThan(180);
  });
});
