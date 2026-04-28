# `topoSort` — fix the bug

`src/topo.ts` exports `topoSort(graph): string[]` and a `CycleError`
class. The function works on DAGs (the visible tests verify this).
On graphs with cycles, the function should throw `CycleError` — but
currently it doesn't; it returns a partial order.

Make `topoSort` throw `CycleError` whenever the input graph contains
a cycle. The error's `cycle` field should contain the node IDs in
the cycle, in cycle order. Visible tests must still pass; tsc clean.

The function signature must not change.
