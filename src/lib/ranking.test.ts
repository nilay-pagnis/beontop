import test from "node:test";
import assert from "node:assert/strict";
import {
  claimPricePaise,
  getMinIncrementPaise,
  rankForBid,
  sortByRank,
  validateBidAmount,
  withRanks,
} from "./ranking";

test("sortByRank orders by bid DESC then oldest first", () => {
  const items = [
    { id: "a", currentBidPaise: 1000, createdAt: "2026-01-02T00:00:00Z" },
    { id: "b", currentBidPaise: 2000, createdAt: "2026-01-03T00:00:00Z" },
    { id: "c", currentBidPaise: 2000, createdAt: "2026-01-01T00:00:00Z" },
  ];
  const sorted = sortByRank(items);
  assert.deepEqual(
    sorted.map((x) => x.id),
    ["c", "b", "a"],
  );
});

test("claim price uses tiered increments", () => {
  assert.equal(getMinIncrementPaise(1), 5000);
  assert.equal(claimPricePaise(100_00, 1), 105_00);
  assert.equal(claimPricePaise(100_00, 50), 110_00);
});

test("rankForBid places higher bids above", () => {
  const listings = [
    { id: "1", currentBidPaise: 500_00, createdAt: "2026-01-01T00:00:00Z" },
    { id: "2", currentBidPaise: 300_00, createdAt: "2026-01-02T00:00:00Z" },
  ];
  assert.equal(rankForBid(listings, 600_00), 1);
  assert.equal(rankForBid(listings, 400_00), 2);
  assert.equal(rankForBid(listings, 600_00, "2"), 1);
});

test("validateBidAmount enforces minima", () => {
  assert.equal(validateBidAmount({ amountPaise: 100_00, boardSize: 0 }).ok, false);
  assert.equal(validateBidAmount({ amountPaise: 150_00, boardSize: 0 }).ok, true);
  const outbid = validateBidAmount({
    amountPaise: 104_00,
    existing: { currentBidPaise: 100_00 },
    existingRank: 1,
    boardSize: 10,
  });
  assert.equal(outbid.ok, false);
});

test("withRanks assigns 1-based ranks", () => {
  const ranked = withRanks([
    { currentBidPaise: 10, createdAt: "2026-01-01T00:00:00Z" },
    { currentBidPaise: 20, createdAt: "2026-01-02T00:00:00Z" },
  ]);
  assert.equal(ranked[0].rank, 1);
  assert.equal(ranked[0].currentBidPaise, 20);
});
