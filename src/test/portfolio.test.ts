import { describe, it, expect } from "vitest";
import {
  DEFAULT_PIN,
  makeDefaultPortfolio,
  migratePortfolio,
  readBackup,
  reorder,
  safeUrl,
} from "../lib/portfolio";
describe("Portfolio management", () => {
  it("updates untouched demo contact details without losing edited content", () => {
    const saved = makeDefaultPortfolio("", "");
    saved.email = "hello@example.com";
    saved.role = "Creative designer & digital maker";
    saved.bio = "My custom biography";
    const result = migratePortfolio(saved, makeDefaultPortfolio("", ""));
    expect(result.email).toBe("badiujjaman.badhon.bd@gmail.com");
    expect(result.role).toBe("Software Engineering Graduate | Cyber Security");
    expect(result.bio).toBe("My custom biography");
  });
  it("uses the CV's real email and telephone", () => {
    const data = makeDefaultPortfolio("", "");
    expect(data.email).toBe("badiujjaman.badhon.bd@gmail.com");
    expect(data.phone).toBe("+8801782228894");
  });
  it("uses the CV's degree result and completion date", () => {
    const data = makeDefaultPortfolio("", "");
    expect(data.stats[0]?.value).toBe("3.62");
    expect(data.experience.find((item) => item.id === "e4")?.category).toBe(
      "Education · Completed 7 January 2026",
    );
  });
  it("keeps the supplied internship and mentoring durations", () => {
    const data = makeDefaultPortfolio("", "");
    expect(data.experience[0]?.category).toBe("Experience · 3 months");
    expect(data.experience[1]?.category).toBe("Experience · 6 months");
  });
  it("preserves local changes and PIN when refreshing CV content", () => {
    const data = makeDefaultPortfolio("", "");
    data.shortName = "Custom name";
    data.pin = "5678";
    data.photo = "my-photo";
    const result = migratePortfolio(data, makeDefaultPortfolio("", "", "cv-photo"));
    expect(result.shortName).toBe("Custom name");
    expect(result.pin).toBe("5678");
    expect(result.photo).toBe("my-photo");
  });
  it("starts with the requested default PIN 1234", () => {
    expect(makeDefaultPortfolio("", "").pin).toBe("1234");
    expect(DEFAULT_PIN).toBe("1234");
  });
  it("preserves a changed PIN through backup export and import", () => {
    const data = makeDefaultPortfolio("", "");
    data.pin = "5678";
    expect(readBackup(JSON.stringify(data)).pin).toBe("5678");
  });
  it("preserves saved photos and hidden sections in a backup", () => {
    const data = makeDefaultPortfolio("", "");
    data.photo = "data:image/jpeg;base64,example";
    data.sections.skills = false;
    const result = readBackup(JSON.stringify(data));
    expect(result.photo).toBe(data.photo);
    expect(result.sections.skills).toBe(false);
  });
  it("reorders items without losing content", () => {
    expect(reorder(["a", "b"], 1, -1)).toEqual(["b", "a"]);
  });
  it("rejects invalid backups", () => {
    expect(() => readBackup('{"pin":"a"}')).toThrow();
  });
  it("does not permit executable social URLs", () => {
    expect(safeUrl("javascript:alert(1)")).toBe("");
    expect(safeUrl("https://github.com/")).toBe("https://github.com/");
  });
});
