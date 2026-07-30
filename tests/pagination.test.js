import assert from "node:assert/strict";
import test from "node:test";

import { getPaginationItems, paginate } from "../js/pagination.js";

const items = Array.from({ length: 25 }, (_, index) => index + 1);

test("paginates with the default eight items per page", () => {
  const result = paginate(items);
  assert.deepEqual(result.items, [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.equal(result.totalPages, 4);
  assert.equal(result.totalItems, 25);
});

test("supports page sizes 8, 12, and 20", () => {
  assert.equal(paginate(items, 1, 8).items.length, 8);
  assert.equal(paginate(items, 1, 12).items.length, 12);
  assert.equal(paginate(items, 1, 20).items.length, 20);
  assert.equal(paginate(items, 1, 9).pageSize, 8);
});

test("first page exposes only a next transition", () => {
  const result = paginate(items, 1, 8);
  assert.equal(result.hasPrevious, false);
  assert.equal(result.hasNext, true);
  assert.equal(result.previousPage, 1);
  assert.equal(result.nextPage, 2);
});

test("last page exposes only a previous transition", () => {
  const result = paginate(items, 4, 8);
  assert.deepEqual(result.items, [25]);
  assert.equal(result.hasPrevious, true);
  assert.equal(result.hasNext, false);
  assert.equal(result.previousPage, 3);
  assert.equal(result.nextPage, 4);
});

test("out-of-range pages clamp to the nearest real page", () => {
  assert.equal(paginate(items, -4, 8).page, 1);
  assert.equal(paginate(items, 99, 8).page, 4);
});

test("empty results remain on an accessible page one", () => {
  const result = paginate([], 9, 8);
  assert.equal(result.page, 1);
  assert.equal(result.totalPages, 1);
  assert.deepEqual(result.items, []);
  assert.equal(result.endIndex, 0);
});

test("large pagination models contain first, last, nearby pages, and ellipses", () => {
  assert.deepEqual(getPaginationItems(10, 20), [
    1,
    "ellipsis-start",
    9,
    10,
    11,
    "ellipsis-end",
    20,
  ]);
  assert.deepEqual(getPaginationItems(1, 4), [1, 2, 3, 4]);
});
