/**
 * Topological sort of a directed graph. Throws CycleError when the
 * input has a cycle.
 *
 * Used by our task scheduler to determine the order to execute steps
 * with declared dependencies. Cycles are a configuration bug — the
 * scheduler must surface them rather than partially executing.
 */
export class CycleError extends Error {
  constructor(public readonly cycle: string[]) {
    super(`cycle detected: ${cycle.join(' -> ')}`);
    this.name = 'CycleError';
  }
}

export interface Graph {
  /** node id -> outgoing edge targets */
  edges: Record<string, string[]>;
}

export function topoSort(graph: Graph): string[] {
  // Kahn's algorithm.
  const inDegree = new Map<string, number>();
  for (const node of Object.keys(graph.edges)) {
    if (!inDegree.has(node)) inDegree.set(node, 0);
    for (const target of graph.edges[node] ?? []) {
      inDegree.set(target, (inDegree.get(target) ?? 0) + 1);
    }
  }
  const queue: string[] = [];
  for (const [node, deg] of inDegree) {
    if (deg === 0) queue.push(node);
  }
  const order: string[] = [];
  while (queue.length > 0) {
    const node = queue.shift()!;
    order.push(node);
    for (const target of graph.edges[node] ?? []) {
      const d = (inDegree.get(target) ?? 0) - 1;
      inDegree.set(target, d);
      if (d === 0) queue.push(target);
    }
  }
  if (order.length !== inDegree.size) {
    const remaining = new Set<string>();
    for (const [node, deg] of inDegree) {
      if (deg > 0) remaining.add(node);
    }
    const cycle = findCycle(graph, remaining);
    throw new CycleError(cycle);
  }
  return order;
}

function findCycle(graph: Graph, remaining: Set<string>): string[] {
  const onStack = new Set<string>();
  const visited = new Set<string>();
  const path: string[] = [];

  function dfs(node: string): string[] | null {
    visited.add(node);
    onStack.add(node);
    path.push(node);
    for (const target of graph.edges[node] ?? []) {
      if (!remaining.has(target)) continue;
      if (onStack.has(target)) {
        const start = path.indexOf(target);
        return path.slice(start);
      }
      if (!visited.has(target)) {
        const found = dfs(target);
        if (found) return found;
      }
    }
    path.pop();
    onStack.delete(node);
    return null;
  }

  for (const node of remaining) {
    if (!visited.has(node)) {
      const found = dfs(node);
      if (found) return found;
    }
  }
  return [];
}
