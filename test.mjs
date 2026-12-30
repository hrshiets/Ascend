import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const { rows, tests, links, drills } = JSON.parse(
  readFileSync("src/data.json"),
);
assert.equal(rows.length, 151);
rows.forEach(([day], i) =>
  assert.equal(
    day,
    new Date(Date.UTC(2027, 0, i + 1)).toISOString().slice(0, 10),
  ),
);
assert.equal(tests.length, 9);
assert.equal(links.length, 38);
assert.equal(drills.length, 72);
for (const a of drills) {
  const k = a[11].split("/").map(Number);
  assert.equal(k.length, 10);
  a.slice(1, 11).forEach((v, i) => {
    const [x, y] = v.match(/[+-]?[0-9.]+/g).map(Number);
    const sol = v.includes("gives")
      ? y / (1 + x / 100)
      : v.includes("what")
        ? (100 * y) / x
        : v.includes("%")
          ? (x * y) / 100
          : v.includes("÷")
            ? x / y
            : v.includes("²")
              ? x * x
              : x * y;
    assert.ok(Math.abs(k[i] - sol) < 1e-7, v);
  });
}
