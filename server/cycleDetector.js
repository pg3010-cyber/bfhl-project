/**
 * Detects whether a directed cycle exists inside a component using iterative DFS.
 *
 * @param {string[]} componentNodes Nodes that belong to a single connected component.
 * @param {Map<string, string[]>} adjacencyList Directed adjacency list.
 * @returns {boolean}
 */
function detectCycleInComponent(componentNodes, adjacencyList) {
  const nodeState = new Map();

  componentNodes.forEach(function (node) {
    nodeState.set(node, 0);
  });

  for (let i = 0; i < componentNodes.length; i += 1) {
    const startNode = componentNodes[i];

    if (nodeState.get(startNode) !== 0) {
      continue;
    }

    const stack = [
      {
        node: startNode,
        childIndex: 0
      }
    ];

    nodeState.set(startNode, 1);

    while (stack.length > 0) {
      const frame = stack[stack.length - 1];
      const children = adjacencyList.get(frame.node) || [];

      if (frame.childIndex >= children.length) {
        nodeState.set(frame.node, 2);
        stack.pop();
        continue;
      }

      const child = children[frame.childIndex];
      frame.childIndex += 1;

      if (!nodeState.has(child)) {
        continue;
      }

      if (nodeState.get(child) === 1) {
        return true;
      }

      if (nodeState.get(child) === 0) {
        nodeState.set(child, 1);
        stack.push({
          node: child,
          childIndex: 0
        });
      }
    }
  }

  return false;
}

/**
 * Calculates tree depth using iterative DFS.
 *
 * Depth is defined as the number of nodes on the longest root-to-leaf path.
 *
 * @param {string} root Root node of a non-cyclic hierarchy.
 * @param {Map<string, string[]>} adjacencyList Directed adjacency list.
 * @returns {number}
 */
function calculateDepth(root, adjacencyList) {
  let maxDepth = 0;
  const stack = [
    {
      node: root,
      depth: 1
    }
  ];

  while (stack.length > 0) {
    const current = stack.pop();
    const children = adjacencyList.get(current.node) || [];

    if (current.depth > maxDepth) {
      maxDepth = current.depth;
    }

    for (let i = children.length - 1; i >= 0; i -= 1) {
      stack.push({
        node: children[i],
        depth: current.depth + 1
      });
    }
  }

  return maxDepth;
}

module.exports = {
  detectCycleInComponent: detectCycleInComponent,
  calculateDepth: calculateDepth
};
