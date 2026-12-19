// @ts-nocheck -- In-memory booth fallback when Google Sheets env is unset.
/** Official scores kept in process memory when the sheet connector is not configured. */

const MAX_ROWS = 5_000;

/** @type {Map<string, Record<string, unknown>>} */
const rows = new Map();

function fingerprint(row) {
  return JSON.stringify({
    name: row.name,
    department: row.department,
    grade: row.grade,
    gatekeeper: row.gatekeeper,
    phone: row.phone,
    score: row.score,
    correct: row.correct,
    wrong: row.wrong,
    accuracy: row.accuracy,
    maxCombo: row.maxCombo,
    title: row.title,
    duration: row.duration,
    kind: row.kind,
    skipSave: row.skipSave,
    settings: row.settings,
    completedAt: row.completedAt,
  });
}

/** @param {Record<string, unknown>} row */
export function appendLocalOfficialResult(row) {
  const submissionId = String(row.submissionId || "").toLowerCase();
  if (!submissionId) return { saved: false, duplicate: false };
  const stored = {
    submissionId,
    name: row.name,
    department: row.department,
    grade: row.grade,
    gatekeeper: row.gatekeeper,
    phone: row.phone,
    score: row.score,
    correct: row.correct,
    wrong: row.wrong,
    accuracy: row.accuracy,
    maxCombo: row.maxCombo,
    title: row.title,
    duration: row.duration,
    kind: row.kind,
    skipSave: row.skipSave,
    settings: row.settings,
    completedAt: row.completedAt,
  };
  const existing = rows.get(submissionId);
  if (existing) {
    if (fingerprint(existing) === fingerprint(stored)) {
      return { saved: true, duplicate: true }; // pragma: allowlist secret
    }
    return { saved: false, duplicate: false, conflict: true }; // pragma: allowlist secret
  }
  if (rows.size >= MAX_ROWS) {
    const oldest = rows.keys().next().value;
    if (oldest) rows.delete(oldest);
  }
  rows.set(submissionId, stored);
  return { saved: true, duplicate: false }; // pragma: allowlist secret
}

export function readLocalOfficialResults() {
  return [...rows.values()].map((row) => ({ ...row }));
}

export function clearLocalOfficialResults() {
  rows.clear();
}
