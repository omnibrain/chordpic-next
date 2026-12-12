import { withValidSize } from "./useChart";

const chart = (frets: unknown, strings: unknown) =>
  ({
    chord: { fingers: [], barres: [] },
    settings: { frets, strings, title: "Am" },
  }) as never;

describe("withValidSize", () => {
  it("keeps valid sizes untouched", () => {
    const valid = chart(5, 7);
    expect(withValidSize(valid)).toBe(valid);
  });

  it.each([
    [4.5, 6],
    [-1, 6],
    [0, 6],
    [4, 4.5],
    [4, 1],
    [4, 51],
    [undefined, 6],
  ])("repairs frets=%p strings=%p", (frets, strings) => {
    const { settings } = withValidSize(chart(frets, strings));
    expect(Number.isInteger(settings.frets)).toBe(true);
    expect(Number.isInteger(settings.strings)).toBe(true);
    expect(settings.frets).toBeGreaterThanOrEqual(1);
    expect(settings.strings).toBeGreaterThanOrEqual(2);
    expect(settings.title).toBe("Am");
  });
});
