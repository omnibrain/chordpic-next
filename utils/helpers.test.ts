import { toDateTime } from "./helpers";

it("converts Stripe's Unix seconds to the same instant", () => {
  expect(toDateTime(1796149007).toISOString()).toBe("2026-12-01T18:16:47.000Z");
});
