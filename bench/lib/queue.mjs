/** Thrown when the Claude plan's limit stopped a review. The run stops, and picks up here later. */
export class LimitError extends Error {}

/**
 * Runs every job that has no result yet, `concurrency` at a time. A failed job doesn't stop the
 * rest. A plan limit does: no new job starts, and the ones already running finish.
 */
export async function runPending({
  jobs,
  hasResult,
  runJob,
  concurrency = 1,
  log = console.log,
}) {
  const pending = jobs.filter((job) => !hasResult(job));
  const outcome = {
    done: 0,
    skipped: jobs.length - pending.length,
    failed: [],
    limit: null,
  };

  async function worker() {
    while (pending.length > 0 && !outcome.limit) {
      const job = pending.shift();
      try {
        await runJob(job);
        outcome.done += 1;
      } catch (error) {
        if (error instanceof LimitError) {
          outcome.limit = error.message;
        } else {
          outcome.failed.push({ job, reason: error.message });
          log(
            `FAILED ${typeof job === "string" ? job : job.name}: ${error.message}`,
          );
        }
      }
    }
  }

  await Promise.all(Array.from({ length: concurrency }, worker));
  return outcome;
}
