import assert from "node:assert/strict";
import test from "node:test";

import { reconcileSnapshot, snapshotHasOlder } from "../src/chat/messages.ts";
import type { EventMessage } from "../src/chat/types.ts";

const chatMsg = (seq: number, clientId = "other", content = `m-${seq}`): EventMessage => ({
  type: "chat",
  seq,
  clientId,
  sender: "⚡ VOLT #other",
  content,
  time: "12:00:00",
});

test("reconcileSnapshot handles initial snapshot and sets pagination from history length", () => {
  const history = Array.from({ length: 50 }, (_, i) => chatMsg(i + 1));
  const plan = reconcileSnapshot([], 0, { history, seq: 50, truncated: false }, "me");

  assert.equal(plan.resetPagination, true);
  assert.equal(plan.nextLastSeq, 50);
  assert.equal(plan.missedCount, 0);
  assert.equal(plan.messages.length, 50);
  assert.equal(snapshotHasOlder(plan.messages.length, plan.paginationTruncated), true);
});

test("reconcileSnapshot merges incremental reconnects without resetting pagination", () => {
  const prev = [chatMsg(1, "me"), chatMsg(2, "other")];
  const incoming = [chatMsg(3, "other"), chatMsg(4, "me")];
  const plan = reconcileSnapshot(prev, 2, { history: incoming, seq: 4, truncated: false }, "me");

  assert.equal(plan.resetPagination, false);
  assert.equal(plan.nextLastSeq, 4);
  assert.equal(plan.missedCount, 1);
  assert.deepEqual(
    plan.messages.map((m) => m.seq),
    [1, 2, 3, 4],
  );
});

test("reconcileSnapshot replaces stale pre-gap messages on truncated reconnect so pagination can backfill", () => {
  const prev = Array.from({ length: 10 }, (_, i) => chatMsg(i + 1));
  // Simulate 60 messages sent while offline (seqs 11..70); server in-memory window only holds 21..70.
  const history = Array.from({ length: 50 }, (_, i) =>
    chatMsg(i + 21, i % 2 === 0 ? "other" : "me"),
  );
  const plan = reconcileSnapshot(prev, 10, { history, seq: 70, truncated: true }, "me");

  assert.equal(plan.resetPagination, true);
  assert.equal(plan.paginationTruncated, true);
  assert.equal(plan.nextLastSeq, 70);
  assert.equal(plan.missedCount, 25);
  // Oldest message in list must be 21 (not 1), so /api/history?before=21 can backfill 1..20 without a hole.
  assert.equal(plan.messages[0]?.seq, 21);
  assert.equal(plan.messages.at(-1)?.seq, 70);
  // Even if moderation deleted rows leaving <50 items in snapshot, truncated=true must keep hasMore enabled.
  assert.equal(snapshotHasOlder(45, plan.paginationTruncated), true);
});

test("reconcileSnapshot resets lastSeq downward when server restarts with lower sequence state", () => {
  const prev = [chatMsg(8), chatMsg(9), chatMsg(10)];

  // Case 1: Server restarted empty (seq omitted -> 0).
  const emptyPlan = reconcileSnapshot(prev, 10, { history: [], seq: undefined }, "me");
  assert.equal(emptyPlan.resetPagination, true);
  assert.equal(emptyPlan.nextLastSeq, 0);
  assert.deepEqual(emptyPlan.messages, []);
  assert.equal(snapshotHasOlder(emptyPlan.messages.length, emptyPlan.paginationTruncated), false);

  // Case 2: Server restarted and produced seq 1..3 before client reconnected with ?since=10.
  const restartedHistory = [chatMsg(1), chatMsg(2), chatMsg(3)];
  const partialPlan = reconcileSnapshot(
    prev,
    10,
    { history: restartedHistory, seq: 3, truncated: false },
    "me",
  );
  assert.equal(partialPlan.resetPagination, true);
  assert.equal(partialPlan.nextLastSeq, 3);
  assert.deepEqual(
    partialPlan.messages.map((m) => m.seq),
    [1, 2, 3],
  );
});
