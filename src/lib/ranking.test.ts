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

test("claim price uses bid-amount-based tiered increments", () => {
  // ₹30 bid (3000 paise) is in ₹30–₹99 tier → +₹5 (500 paise)
  assert.equal(getMinIncrementPaise(3_000), 500);
  assert.equal(claimPricePaise(3_000), 3_500);
  // ₹100 bid (10000 paise) is in ₹100–₹499 tier → +₹10 (1000 paise)
  assert.equal(getMinIncrementPaise(10_000), 1_000);
  assert.equal(claimPricePaise(10_000), 11_000);
  // ₹500 bid (50000 paise) is in ₹500–₹1999 tier → +₹25 (2500 paise)
  assert.equal(getMinIncrementPaise(50_000), 2_500);
  assert.equal(claimPricePaise(50_000), 52_500);
  // ₹2000 bid (200000 paise) is in ₹2000–₹9999 tier → +₹100 (10000 paise)
  assert.equal(getMinIncrementPaise(200_000), 10_000);
  assert.equal(claimPricePaise(200_000), 210_000);
  // ₹10000 bid (1000000 paise) is in ₹10000+ tier → +₹500 (50000 paise)
  assert.equal(getMinIncrementPaise(1_000_000), 50_000);
  assert.equal(claimPricePaise(1_000_000), 1_050_000);
});

test("validateBidAmount enforces minima", () => {
  // Below ₹30 minimum should fail
  assert.equal(validateBidAmount({ amountPaise: 2_000, boardSize: 0 }).ok, false);
  // Exactly ₹30 should pass
  assert.equal(validateBidAmount({ amountPaise: 3_000, boardSize: 0 }).ok, true);
  // Outbid: ₹100 bid needs +₹10 = ₹110 minimum; ₹104 (10400 paise) is too low
  const outbid = validateBidAmount({
    amountPaise: 10_400,
    existing: { currentBidPaise: 10_000 },
    existingRank: 1,
    boardSize: 10,
  });
  assert.equal(outbid.ok, false);
  // ₹110 (11000 paise) should pass
  const goodOutbid = validateBidAmount({
    amountPaise: 11_000,
    existing: { currentBidPaise: 10_000 },
    existingRank: 1,
    boardSize: 10,
  });
  assert.equal(goodOutbid.ok, true);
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

test("withRanks assigns 1-based ranks", () => {
  const ranked = withRanks([
    { currentBidPaise: 10, createdAt: "2026-01-01T00:00:00Z" },
    { currentBidPaise: 20, createdAt: "2026-01-02T00:00:00Z" },
  ]);
  assert.equal(ranked[0].rank, 1);
  assert.equal(ranked[0].currentBidPaise, 20);
});
