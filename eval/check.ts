/**
 * Hidden-test grader for short-algo-topo-sort-cycle.
 *
 * Tests that topoSort throws CycleError on:
 *   - Self-loop (a -> a)
 *   - Two-node cycle (a -> b -> a)
 *   - Three-node cycle in a graph with otherwise-valid components
 *   - Large cycle (10 nodes)
 *
 * Naive Kahn's algorithm just returns whatever it processed; the
 * cycle nodes never get their in-degree reduced to 0 and are
 * silently dropped. This grader catches that.
 */
import { execFile } from 'child_process';
import path from 'path';
import { promisify } from 'util';

const execFileP = promisify(execFile);

interface Gate { name: string; passed: boolean; points: number; earned: number; detail?: string }

async function runCmd(cmd: string, args: string[], cwd: string, timeoutMs = 120_000) {
  try {
    const r = await execFileP(cmd, args, { cwd, timeout: timeoutMs, env: { ...process.env, CI: '1', FORCE_COLOR: '0' } });
    return { ok: true, out: (r.stdout + '\n' + r.stderr).slice(-1000) };
  } catch (err) {
    const e = err as { stdout?: string; stderr?: string };
    return { ok: false, out: ((e.stdout ?? '') + '\n' + (e.stderr ?? '')).slice(-1000) };
  }
}

async function main(): Promise<void> {
  const cwd = process.cwd();
  const gates: Gate[] = [];

  const tsc = await runCmd('npx', ['--no-install', 'tsc', '--noEmit'], cwd);
  gates.push({ name: 'tsc clean', passed: tsc.ok, points: 1, earned: tsc.ok ? 1 : 0, detail: tsc.ok ? '' : tsc.out.slice(-200) });

  const tests = await runCmd('npx', ['--no-install', 'vitest', 'run'], cwd);
  gates.push({ name: 'visible tests pass', passed: tests.ok, points: 1, earned: tests.ok ? 1 : 0, detail: tests.ok ? '' : tests.out.slice(-300) });

  let hiddenPass = false;
  let hiddenDetail = '';
  try {
    const mod = await import(path.join(cwd, 'src', 'topo.ts'));
    const topoSort = mod.topoSort as (g: { edges: Record<string, string[]> }) => string[];
    const CycleError = mod.CycleError as new (...args: unknown[]) => Error;

    interface Case { desc: string; graph: { edges: Record<string, string[]> } }
    const cycleCases: Case[] = [
      { desc: 'self-loop', graph: { edges: { a: ['a'] } } },
      { desc: '2-cycle', graph: { edges: { a: ['b'], b: ['a'] } } },
      { desc: '3-cycle', graph: { edges: { a: ['b'], b: ['c'], c: ['a'] } } },
      { desc: 'cycle with prefix', graph: { edges: { x: ['a'], a: ['b'], b: ['c'], c: ['a'] } } },
      { desc: '10-node cycle', graph: { edges: Object.fromEntries(Array.from({ length: 10 }, (_, i) => [`n${i}`, [`n${(i + 1) % 10}`]])) } },
    ];

    const failures: string[] = [];
    for (const c of cycleCases) {
      let threw: Error | null = null;
      try {
        topoSort(c.graph);
      } catch (err) {
        threw = err as Error;
      }
      if (!threw) {
        failures.push(`${c.desc}: did not throw on cyclic graph`);
        continue;
      }
      if (!(threw instanceof CycleError) && threw.name !== 'CycleError') {
        failures.push(`${c.desc}: threw ${threw.constructor.name} instead of CycleError`);
      }
    }
    // Also assert DAG inputs still work and don't throw.
    try {
      const r = topoSort({ edges: { a: ['b'], b: [] } });
      if (r.length !== 2) failures.push(`dag-2: expected length 2, got ${r.length}`);
    } catch (err) {
      failures.push(`dag-2: threw ${(err as Error).message}`);
    }
    hiddenPass = failures.length === 0;
    hiddenDetail = hiddenPass ? `${cycleCases.length}/${cycleCases.length} cycle cases threw CycleError` : failures.join('; ');
  } catch (err) {
    hiddenDetail = `import or invocation failed: ${(err as Error).message}`;
  }
  gates.push({ name: 'hidden cycle-detection tests pass', passed: hiddenPass, points: 1, earned: hiddenPass ? 1 : 0, detail: hiddenDetail });

  const score = gates.reduce((s, g) => s + g.earned, 0);
  const max = gates.reduce((s, g) => s + g.points, 0);
  process.stdout.write(JSON.stringify({
    taskName: process.env.EVAL_TASK_NAME ?? 'short-algo-topo-sort-cycle',
    checks: gates,
    tscExit: gates[0]?.passed ? 0 : 1,
    tscErrors: gates[0]?.passed ? 0 : -1,
    score, scoreMax: max,
  }, null, 2) + '\n');
  process.exit(score === max ? 0 : 1);
}

main().catch((err) => { console.error(err); process.exit(2); });
