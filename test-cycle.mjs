import { topoSort, CycleError } from './src/topo.js';

console.log('Test 1: Simple cycle a->b->a');
try {
  const result = topoSort({ edges: { a: ['b'], b: ['a'] } });
  console.log('Result:', result);
  console.log('ERROR: Should have throw CycleError');
} catch (e) {
  if (e instanceof CycleError) {
    console.log('Got CycleError, cycle:', e.cycle);
  } else {
    console.log('Wrong error', e);
  }
}

console.log('\nTest 2: Self-reference cycle');
try {
  const result = topoSort({ edges: { a: ['a'] } });
  console.log('Result:', result);
  console.log('ERROR: Should have throw CycleError');
} catch (e) {
  if (e instanceof CycleError) {
    console.log('Got CycleError, cycle:', e.cycle);
  } else {
    console.log('Wrong error', e);
  }
}

console.log('\nTest 3: Larger cycle');
try {
  const result = topoSort({ edges: { a: ['b'], b: ['c'], c: ['a'] } });
  console.log('Result:', result);
  console.log('ERROR: Should have throw CycleError');
} catch (e) {
  if (e instanceof CycleError) {
    console.log('Got CycleError, cycle:', e.cycle);
  } else {
    console.log('Wrong error', e);
  }
}
