const {
  detectCycleInComponent,
  calculateDepth
} = require("./cycleDetector");

/**
 * Builds hierarchy objects from normalized edges.
 *
 * Rules applied:
 * - Uses only valid, non-duplicate edges.
 * - Enforces first-parent-wins for multi-parent cases.
 * - Uses lexicographically smallest node as root for pure cycles.
 *
 * @param {Array<{ edge: string, parent: string, child: string, index: number }>} validEdges
 * @returns {Array<{ root: string, tree: object, depth?: number, has_cycle?: true }>}
 */
function buildHierarchies(validEdges) {
  const adjacencyList = new Map();
  const undirectedGraph = new Map();
  const parentByChild = new Map();
  const nodeOrder = [];
  const seenNodes = new Set();

  validEdges.forEach(function (edge) {
    ensureNode(edge.parent, adjacencyList, undirectedGraph, nodeOrder, seenNodes);
    ensureNode(edge.child, adjacencyList, undirectedGraph, nodeOrder, seenNodes);

    if (parentByChild.has(edge.child)) {
      return;
    }

    parentByChild.set(edge.child, edge.parent);
    adjacencyList.get(edge.parent).push(edge.child);
    undirectedGraph.get(edge.parent).push(edge.child);
    undirectedGraph.get(edge.child).push(edge.parent);
  });

  return extractComponents(nodeOrder, undirectedGraph).map(function (componentNodes) {
    const root = selectRoot(componentNodes, parentByChild);

    if (detectCycleInComponent(componentNodes, adjacencyList)) {
      return {
        root: root,
        tree: {},
        has_cycle: true
      };
    }

    return {
      root: root,
      tree: buildTreeObject(root, adjacencyList),
      depth: calculateDepth(root, adjacencyList)
    };
  });
}

function ensureNode(node, adjacencyList, undirectedGraph, nodeOrder, seenNodes) {
  if (!adjacencyList.has(node)) {
    adjacencyList.set(node, []);
  }

  if (!undirectedGraph.has(node)) {
    undirectedGraph.set(node, []);
  }

  if (!seenNodes.has(node)) {
    seenNodes.add(node);
    nodeOrder.push(node);
  }
}

function extractComponents(nodeOrder, undirectedGraph) {
  const visited = new Set();
  const components = [];

  nodeOrder.forEach(function (startNode) {
    if (visited.has(startNode)) {
      return;
    }

    const componentNodes = [];
    const stack = [startNode];
    visited.add(startNode);

    while (stack.length > 0) {
      const currentNode = stack.pop();
      const neighbors = undirectedGraph.get(currentNode) || [];
      componentNodes.push(currentNode);

      for (let i = neighbors.length - 1; i >= 0; i -= 1) {
        const neighbor = neighbors[i];

        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          stack.push(neighbor);
        }
      }
    }

    components.push(componentNodes);
  });

  return components;
}

function selectRoot(componentNodes, parentByChild) {
  const candidateRoots = componentNodes.filter(function (node) {
    return !parentByChild.has(node);
  });

  if (candidateRoots.length > 0) {
    return candidateRoots.sort()[0];
  }

  return componentNodes.slice().sort()[0];
}

function buildTreeObject(root, adjacencyList) {
  const tree = {};
  tree[root] = {};

  const stack = [
    {
      node: root,
      branch: tree[root],
      childIndex: 0
    }
  ];

  while (stack.length > 0) {
    const frame = stack[stack.length - 1];
    const children = adjacencyList.get(frame.node) || [];

    if (frame.childIndex >= children.length) {
      stack.pop();
      continue;
    }

    const child = children[frame.childIndex];
    frame.childIndex += 1;
    frame.branch[child] = {};

    stack.push({
      node: child,
      branch: frame.branch[child],
      childIndex: 0
    });
  }

  return tree;
}

module.exports = {
  buildHierarchies: buildHierarchies
};
