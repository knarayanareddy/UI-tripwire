import assert from "node:assert/strict";
import { createServer } from "vite";

const server = await createServer({
  configFile: "vite.config.ts",
  appType: "custom",
  optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true },
});

function memoryStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => {
      data.set(key, String(value));
    },
    removeItem: (key) => {
      data.delete(key);
    },
  };
}

let passed = 0;
function check(name, fn) {
  try {
    fn();
    passed += 1;
  } catch (error) {
    console.error(`FAIL: ${name}`);
    throw error;
  }
}

try {
  const lab = await server.ssrLoadModule("/src/lib/labLedger.ts");
  const {
    APP_VERSION,
    KEY,
    LEGACY_KEY,
    MIN_REVIEWERS,
    PATHWAY_ID,
    PATHWAY_VERSION,
    RESULTS,
    SCHEMA_VERSION,
    blank,
    buildExport,
    clearLedger,
    counts,
    deriveStatus,
    emptyLedger,
    exclusionIssues,
    isValidDate,
    parseEvidence,
    parseLedger,
    parseProgress,
    readLedger,
    saveLedger,
  } = lab;

  const evidence = (over = {}) => ({
    id: "ev-1",
    result: "pass",
    reviewer: "Alex",
    independent: true,
    title: "Browser run",
    fileName: "run.txt",
    sha256: "a".repeat(64),
    reference: "",
    limitation: "",
    targetCommit: "abc123",
    toolVersion: "1.0.0",
    environment: "macOS, Chromium 140",
    createdAt: "2026-12-19T00:00:00.000Z",
    ...over,
  });
  const entry = (over = {}) => ({ ...blank, ...over, evidence: over.evidence ?? [] });
  const ledger = (entries = {}, currentTargetCommit = "") => ({
    ...emptyLedger(),
    currentTargetCommit,
    entries,
  });

  check("keys and versions are pathway-versioned", () => {
    assert.equal(PATHWAY_ID, "V0-V10");
    assert.equal(PATHWAY_VERSION, "1");
    assert.equal(SCHEMA_VERSION, 2);
    assert.equal(APP_VERSION, "1.0.0");
    assert.equal(MIN_REVIEWERS, 2);
    assert.equal(KEY, "ui-tripwire-validation-lab:v2:V0-V10@1");
    assert.equal(LEGACY_KEY, "ui-tripwire-validation-lab-v1");
    assert.deepEqual(RESULTS, ["pass", "fail", "inconclusive", "not_tested"]);
  });

  check("date validation rejects roll-over dates", () => {
    assert.equal(isValidDate("2026-12-19"), true);
    assert.equal(isValidDate("2024-02-29"), true);
    assert.equal(isValidDate("2026-02-28"), true);
    assert.equal(isValidDate("2026-02-30"), false);
    assert.equal(isValidDate("2025-02-29"), false);
    assert.equal(isValidDate("2026-13-01"), false);
    assert.equal(isValidDate("2026-00-10"), false);
    assert.equal(isValidDate("2026-2-3"), false);
    assert.equal(isValidDate("2026-12-19T00:00:00Z"), false);
    assert.equal(isValidDate(""), false);
  });

  check("parseEvidence rejects wrong shapes and types", () => {
    assert.ok(parseEvidence(evidence()));
    assert.equal(parseEvidence(null), null);
    assert.equal(parseEvidence([]), null);
    assert.equal(parseEvidence(evidence({ id: "" })), null);
    assert.equal(parseEvidence(evidence({ result: "done" })), null);
    assert.equal(parseEvidence(evidence({ independent: "yes" })), null);
    assert.equal(parseEvidence(evidence({ sha256: 5 })), null);
    const { reference: _missing, ...withoutReference } = evidence();
    assert.equal(parseEvidence(withoutReference), null);
  });

  check("parseProgress rejects invalid status and evidence", () => {
    assert.ok(parseProgress(entry()));
    assert.equal(parseProgress(null), null);
    assert.equal(parseProgress(entry({ status: "done" })), null);
    assert.equal(parseProgress(entry({ evidence: "none" })), null);
    assert.equal(parseProgress(entry({ evidence: [evidence({ result: "maybe" })] })), null);
    assert.equal(parseProgress(entry({ approver: 1 })), null);
  });

  check("parseLedger accepts valid ledgers and rejects wrong metadata", () => {
    const valid = ledger({ "V1.1.1": entry({ status: "in_progress", evidence: [evidence()] }) }, "abc123");
    assert.deepEqual(parseLedger(JSON.parse(JSON.stringify(valid))), valid);
    assert.equal(parseLedger(null), null);
    assert.equal(parseLedger({ ...valid, schemaVersion: 1 }), null);
    assert.equal(parseLedger({ ...valid, pathwayId: "P0-P12" }), null);
    assert.equal(parseLedger({ ...valid, pathwayVersion: "2" }), null);
    assert.equal(parseLedger({ ...valid, currentTargetCommit: 7 }), null);
    assert.equal(parseLedger({ ...valid, entries: [] }), null);
    assert.equal(parseLedger({ ...valid, entries: { "V1.1.1": entry({ status: "bogus" }) } }), null);
  });

  check("parseLedger rejects prototype-polluting entry keys", () => {
    const base = { schemaVersion: 2, pathwayId: "V0-V10", pathwayVersion: "1", currentTargetCommit: "", entries: {} };
    for (const key of ["__proto__", "constructor", "prototype"]) {
      const own = JSON.parse(`{"${key}": ${JSON.stringify(entry())}}`);
      assert.equal(parseLedger({ ...base, entries: own }), null, key);
    }
  });

  check("deriveStatus needs two distinct reviewers on the same context", () => {
    const doneEntry = entry({
      evidence: [evidence({ reviewer: "Alex" }), evidence({ id: "ev-2", reviewer: "Sam" })],
    });
    assert.equal(deriveStatus(doneEntry, ledger()), "done");
    const sameName = entry({
      evidence: [evidence({ reviewer: " Alex " }), evidence({ id: "ev-2", reviewer: "alex" })],
    });
    assert.equal(deriveStatus(sameName, ledger()), "in_progress");
    const oneReviewer = entry({ evidence: [evidence({ reviewer: "Alex" })] });
    assert.equal(deriveStatus(oneReviewer, ledger()), "in_progress");
    const otherTool = entry({
      evidence: [evidence({ reviewer: "Alex", toolVersion: "1.0.0" }), evidence({ id: "ev-2", reviewer: "Sam", toolVersion: "0.9.0" })],
    });
    assert.equal(deriveStatus(otherTool, ledger()), "in_progress");
    const otherCommit = entry({
      evidence: [evidence({ reviewer: "Alex", targetCommit: "abc123" }), evidence({ id: "ev-2", reviewer: "Sam", targetCommit: "def456" })],
    });
    assert.equal(deriveStatus(otherCommit, ledger()), "in_progress");
    const otherEnvironment = entry({
      evidence: [evidence({ reviewer: "Alex", environment: "Chrome" }), evidence({ id: "ev-2", reviewer: "Sam", environment: "Firefox" })],
    });
    assert.equal(deriveStatus(otherEnvironment, ledger()), "in_progress");
    const noDigest = entry({
      evidence: [evidence({ reviewer: "Alex" }), evidence({ id: "ev-2", reviewer: "Sam", sha256: "" })],
    });
    assert.equal(deriveStatus(noDigest, ledger()), "in_progress");
  });

  check("latest evidence overrides older passes", () => {
    const passes = [evidence({ id: "old-pass", reviewer: "Sam" }), evidence({ reviewer: "Alex" })];
    assert.equal(deriveStatus(entry({ evidence: [evidence({ result: "fail", id: "fail" }), ...passes] }), ledger()), "failed");
    assert.equal(deriveStatus(entry({ evidence: [evidence({ result: "inconclusive" }), ...passes] }), ledger()), "inconclusive");
    assert.equal(deriveStatus(entry({ evidence: [evidence({ result: "not_tested" }), ...passes] }), ledger()), "not_tested");
    assert.equal(deriveStatus(entry({ status: "not_started", evidence: [evidence({ result: "fail" })] }), ledger()), "failed");
  });

  check("incomplete context and stale commits are not done", () => {
    const passes = [evidence({ reviewer: "Alex" }), evidence({ id: "ev-2", reviewer: "Sam" })];
    for (const field of ["targetCommit", "toolVersion", "environment"]) {
      const incomplete = passes.map((item, index) => ({ ...item, [field]: index === 0 ? "" : item[field] }));
      assert.equal(deriveStatus(entry({ evidence: incomplete }), ledger()), "in_progress", field);
    }
    const stalePasses = [evidence({ reviewer: "Alex", targetCommit: "old" }), evidence({ id: "ev-2", reviewer: "Sam", targetCommit: "old" })];
    assert.equal(deriveStatus(entry({ evidence: stalePasses }), ledger({}, "abc123")), "stale");
    assert.equal(deriveStatus(entry({ evidence: passes }), ledger({}, "abc123")), "done");
    assert.equal(deriveStatus(entry({ evidence: [evidence({ result: "fail" }), ...stalePasses] }), ledger({}, "abc123")), "failed");
  });

  check("dispositions and empty entries map to the right status", () => {
    assert.equal(deriveStatus(entry(), ledger()), "not_started");
    assert.equal(deriveStatus(entry({ status: "in_progress" }), ledger()), "in_progress");
    for (const status of ["blocked", "not_applicable", "out_of_scope"]) {
      assert.equal(deriveStatus(entry({ status, evidence: [evidence(), evidence({ id: "ev-2", reviewer: "Sam" })] }), ledger()), status);
    }
  });

  check("counts tally every effective status", () => {
    const data = ledger({
      a: entry({ evidence: [evidence({ reviewer: "Alex" }), evidence({ id: "ev-2", reviewer: "Sam" })] }),
      b: entry({ evidence: [evidence({ result: "fail" })] }),
      c: entry({ status: "blocked" }),
    });
    const result = counts(["a", "b", "c", "d"], data);
    assert.equal(result.done, 1);
    assert.equal(result.failed, 1);
    assert.equal(result.blocked, 1);
    assert.equal(result.not_started, 1);
    assert.equal(Object.values(result).reduce((sum, value) => sum + value, 0), 4);
  });

  check("exclusion fields are all required", () => {
    const valid = entry({ reason: "Vendor demo has no test build", approver: "Priya", approvedAt: "2026-12-19", revisitTrigger: "At beta launch" });
    assert.deepEqual(exclusionIssues(valid), []);
    assert.ok(exclusionIssues({ ...valid, reason: "short" }).some((item) => item.includes("reason")));
    assert.ok(exclusionIssues({ ...valid, approver: " " }).some((item) => item.includes("approver")));
    assert.ok(exclusionIssues({ ...valid, approvedAt: "2026-02-30" }).some((item) => item.includes("date")));
    assert.ok(exclusionIssues({ ...valid, revisitTrigger: "" }).some((item) => item.includes("revisit")));
    assert.equal(exclusionIssues({ ...valid, reason: "", approver: "", approvedAt: "", revisitTrigger: "" }).length, 4);
  });

  check("readLedger loads v2 data, reports malformed data and notes legacy v1", () => {
    const valid = ledger({ s1: entry({ status: "in_progress" }) }, "abc123");
    const storage = memoryStorage({ [KEY]: JSON.stringify(valid), [LEGACY_KEY]: '{"v1":true}' });
    const loaded = readLedger(storage);
    assert.equal(loaded.invalid, false);
    assert.equal(loaded.legacy, true);
    assert.deepEqual(loaded.ledger, valid);
    assert.equal(storage.data.get(LEGACY_KEY), '{"v1":true}');

    const empty = readLedger(memoryStorage());
    assert.equal(empty.invalid, false);
    assert.equal(empty.legacy, false);
    assert.deepEqual(empty.ledger, emptyLedger());

    const legacyOnly = readLedger(memoryStorage({ [LEGACY_KEY]: "old" }));
    assert.equal(legacyOnly.invalid, false);
    assert.equal(legacyOnly.legacy, true);
    assert.deepEqual(legacyOnly.ledger, emptyLedger());

    const badJson = readLedger(memoryStorage({ [KEY]: "{not json" }));
    assert.equal(badJson.invalid, true);
    assert.deepEqual(badJson.ledger, emptyLedger());

    const badShape = readLedger(memoryStorage({ [KEY]: JSON.stringify({ ...valid, schemaVersion: 1 }) }));
    assert.equal(badShape.invalid, true);
    assert.deepEqual(badShape.ledger, emptyLedger());
  });

  check("readLedger handles unavailable storage", () => {
    const throwing = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {},
      removeItem: () => {},
    };
    const result = readLedger(throwing);
    assert.equal(result.invalid, true);
    assert.equal(result.legacy, false);
    assert.deepEqual(result.ledger, emptyLedger());
  });

  check("saveLedger writes only the v2 key and reports storage failure", () => {
    const storage = memoryStorage({ [LEGACY_KEY]: "old" });
    const data = ledger({ s1: entry({ status: "in_progress" }) });
    assert.equal(saveLedger(data, storage), true);
    assert.deepEqual(JSON.parse(storage.data.get(KEY)), data);
    assert.equal(storage.data.get(LEGACY_KEY), "old");
    const full = {
      getItem: () => null,
      setItem: () => {
        throw new Error("quota");
      },
      removeItem: () => {},
    };
    assert.equal(saveLedger(data, full), false);
  });

  check("clearLedger removes only the v2 key", () => {
    const storage = memoryStorage({ [KEY]: "{}", [LEGACY_KEY]: "old" });
    assert.equal(clearLedger(storage), true);
    assert.equal(storage.data.has(KEY), false);
    assert.equal(storage.data.get(LEGACY_KEY), "old");
    const blocked = {
      getItem: () => null,
      setItem: () => {},
      removeItem: () => {
        throw new Error("blocked");
      },
    };
    assert.equal(clearLedger(blocked), false);
  });

  check("buildExport carries method metadata and round-trips through import", () => {
    const data = ledger({ s1: entry({ status: "in_progress", evidence: [evidence()] }) }, "abc123");
    const exported = buildExport(data, "2026-12-19T12:00:00.000Z");
    assert.equal(exported.exportedAt, "2026-12-19T12:00:00.000Z");
    assert.equal(exported.mode, "local prototype; unverified identities");
    assert.equal(exported.claimStatus, "draft");
    assert.equal(exported.appVersion, "1.0.0");
    assert.equal(exported.schemaVersion, 2);
    assert.equal(exported.pathwayId, "V0-V10");
    assert.equal(exported.pathwayVersion, "1");
    assert.equal(exported.currentTargetCommit, "abc123");
    assert.ok(!(LEGACY_KEY in exported));
    const parsed = parseLedger(JSON.parse(JSON.stringify(exported)));
    assert.deepEqual(parsed, data);
  });

  console.log(`Validation Lab logic tests OK: ${passed} checks`);
} finally {
  await server.close();
}
