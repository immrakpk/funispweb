import assert from "node:assert/strict";
import test from "node:test";

import { buildMailto } from "../js/contact.js";

test("mailto composer encodes the selected topic and message safely", () => {
  const mailto = buildMailto({
    topic: "player-support",
    name: "Avery Player",
    email: "avery@example.com",
    message: "The jump button fails on Linux & Steam Deck.",
  });
  assert.ok(mailto.startsWith("mailto:support@funisp.com?"));
  assert.match(mailto, /subject=FunISP%20Player%20Support/);
  assert.match(mailto, /Avery%20Player/);
  assert.match(mailto, /Linux%20%26%20Steam%20Deck/);
  assert.doesNotMatch(mailto, /[ \n]/);
});
