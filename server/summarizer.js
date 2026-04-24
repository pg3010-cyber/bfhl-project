/**
 * Builds the summary object for the API response.
 *
 * @param {Array<{ root: string, tree: object, depth?: number, has_cycle?: true }>} hierarchies
 * @returns {{ total_trees: number, total_cycles: number, largest_tree_root: string }}
 */
function buildSummary(hierarchies) {
  let totalTrees = 0;
  let totalCycles = 0;
  let largestTreeRoot = "";
  let largestDepth = 0;

  hierarchies.forEach(function (hierarchy) {
    if (hierarchy.has_cycle) {
      totalCycles += 1;
      return;
    }

    totalTrees += 1;

    if (
      hierarchy.depth > largestDepth ||
      (
        hierarchy.depth === largestDepth &&
        (largestTreeRoot === "" || hierarchy.root < largestTreeRoot)
      )
    ) {
      largestDepth = hierarchy.depth;
      largestTreeRoot = hierarchy.root;
    }
  });

  return {
    total_trees: totalTrees,
    total_cycles: totalCycles,
    largest_tree_root: largestTreeRoot
  };
}

module.exports = {
  buildSummary: buildSummary
};
