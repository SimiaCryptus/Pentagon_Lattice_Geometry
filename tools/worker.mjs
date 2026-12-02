/* ---------------------------------------------------------------------
   tools/worker.mjs
   Worker-thread entrypoint for parallel parameter sweeps.
   --------------------------------------------------------------------- */

import { parentPort } from 'node:worker_threads';
import { executeJob } from './runner.mjs';

if (parentPort) {
  parentPort.on('message', (msg) => {
    const { jobId, opts } = msg;
    try {
      const result = executeJob(opts, jobId);
      parentPort.postMessage({ ok: true, jobId, result });
    } catch (err) {
      parentPort.postMessage({
        ok: false,
        jobId,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  });
}
