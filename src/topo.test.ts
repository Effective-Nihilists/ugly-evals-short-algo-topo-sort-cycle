import { describe, expect, it } from 'vitest';
import { topoSort } from './topo.js';

describe('topoSort (happy path)', () => {
  it('orders a simple chain', () => {
    const order = topoSort({ edges: { a: ['b'], b: ['c'], c: [] } });
    expect(order).toEqual(['a', 'b', 'c']);
  });

  it('orders a diamond', () => {
    const order = topoSort({ edges: { a: ['b', 'c'], b: ['d'], c: ['d'], d: [] } });
    expect(order[0]).toBe('a');
    expect(order[3]).toBe('d');
    expect(order.length).toBe(4);
  });

  it('handles disconnected components', () => {
    const order = topoSort({ edges: { a: ['b'], b: [], x: ['y'], y: [] } });
    expect(order.length).toBe(4);
  });
});
