/**
 * Topological sort of a directed graph. Throws CycleError when the
 * input has a cycle.
 *
 * Used by our task scheduler to determine the order to execute steps
 * with declared dependencies. Cycles are a configuration bug — the
 * scheduler must surface them rather than partially executing.
 */
export class CycleError extends Error {
  readonly cycle: string[];
  constructor(cycle: string[]) {
    super(`cycle detected: ${cycle.join(' -> ')}`);
    this.name = 'CycleError';
    this.cycle = cycle;
  }
}

export interface Graph {
  /** node id -> outgoing edge targets */
  edges: Record<string, string[]>;
}

export function topoSort(graph: Graph): string[] {
  const nodes = new Set<string>();
  for (const node of Object.keys(graph.edges)) {
    nodes.add(node);
    for (const target of graph.edges[node] ?? []) {
      nodes.add(target);
    }
  }

  const WHITE = 0;
  const GRAY = 1;
  const BLACK = 2;
  const color = new Map<string, number>();
  for (const n of nodes) color.set(n, WHITE);

  const order: string[] = [];
  const path: string[] = [];

  const visit = (node: string): void => {
    if (color.get(node) === BLACK) return;
    if (color.get(node) === GRAY) {
      const idx = path.indexOf(node);
      throw new CycleError(path.slice(idx));
    }
    color.set(node, GRAY);
    path.push(node);
    for (const target of graph.edges[node] ?? []) {
      visit(target);
    }
    path.pop();
    color.set(node, BLACK);
    order.push(node);
  };

  for (const node of nodes) {
    if (color.get(node) === WHITE) visit(node);
  }

  return order.reverse();
}
