const EDGE_PATTERN = /^([A-Z])->([A-Z])$/;

/**
 * Validates and normalizes raw edge entries.
 *
 * Rules applied:
 * - Trims each entry before validation.
 * - Accepts only X->Y where X and Y are single uppercase letters.
 * - Rejects self-loops as invalid.
 * - Records duplicate edges once after the first occurrence.
 *
 * @param {unknown[]} entries Raw request entries.
 * @returns {{
 *   validEdges: Array<{ edge: string, parent: string, child: string, index: number }>,
 *   invalidEntries: string[],
 *   duplicateEdges: string[]
 * }}
 */
function validateAndNormalizeEntries(entries) {
  const validEdges = [];
  const invalidEntries = [];
  const duplicateEdges = [];
  const seenEdges = new Set();
  const recordedDuplicates = new Set();

  entries.forEach(function (entry, index) {
    const normalizedEntry = normalizeEntry(entry);
    const match = normalizedEntry.match(EDGE_PATTERN);

    if (!match) {
      invalidEntries.push(normalizedEntry);
      return;
    }

    const parent = match[1];
    const child = match[2];

    if (parent === child) {
      invalidEntries.push(normalizedEntry);
      return;
    }

    if (seenEdges.has(normalizedEntry)) {
      if (!recordedDuplicates.has(normalizedEntry)) {
        duplicateEdges.push(normalizedEntry);
        recordedDuplicates.add(normalizedEntry);
      }

      return;
    }

    seenEdges.add(normalizedEntry);
    validEdges.push({
      edge: normalizedEntry,
      parent: parent,
      child: child,
      index: index
    });
  });

  return {
    validEdges: validEdges,
    invalidEntries: invalidEntries,
    duplicateEdges: duplicateEdges
  };
}

function normalizeEntry(entry) {
  if (typeof entry === "string") {
    return entry.trim().replace(/\u2192/g, "->");
  }

  if (entry === null || typeof entry === "undefined") {
    return "";
  }

  return String(entry).trim().replace(/\u2192/g, "->");
}

module.exports = {
  validateAndNormalizeEntries: validateAndNormalizeEntries
};
