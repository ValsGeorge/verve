import mongoose, { ClientSession } from 'mongoose';

/**
 * Runs `fn` inside a MongoDB transaction: every write made with the session
 * is saved together, or none of them is.
 *
 * - If two transactions write the same document, MongoDB aborts one with a
 *   WriteConflict and `withTransaction` runs `fn` again on fresh data. So `fn`
 *   can run more than once: keep side effects (socket emits, uploads, emails)
 *   out of it, and do them after this returns.
 * - Every query inside `fn` must be given the session, or it runs outside the
 *   transaction.
 */
export async function runInTransaction<T>(fn: (session: ClientSession) => Promise<T>): Promise<T> {
  const session = await mongoose.startSession();
  try {
    let result: T;

    await session.withTransaction(async () => {
      result = await fn(session);
    });
    return result;
  } finally {
    await session.endSession();
  }
}
