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

  if (order.length < inDegree.size) {
    const cycleNodes = new Set<string>();
    for (const [node, deg] of inDegree) {
      if (deg > 0) cycleNodes.add(node);
    }

    const visited = new Set<string>();
    const stack = new Set<string>();
    const parent = new Map<string, string>();

    const findCycle = (node: string): string[] | null => {
      visited.add(node);
      stack.add(node);
      for (const target of graph.edges[node] ?? []) {
        if (!cycleNodes.has(target)) continue;
        if (stack.has(target)) {
          const cycle: string[] = [node];
          let curr = node;
          while (curr !== target) {
            curr = parent.get(curr)!;
            cycle.push(curr);
          }
          cycle.reverse();
          return cycle;
        }
        if (!visited.has(target)) {
          parent.set(target, node);
          const result = findCycle(target);
          if (result) return result;
        }
      }
      stack.delete(node);
      return null;
    };

    for (const node of cycleNodes) {
      if (!visited.has(node)) {
        const cycle = findCycle(node);
        if (cycle) throw new CycleError(cycle);
      }
    }
  }

  return order;
}
