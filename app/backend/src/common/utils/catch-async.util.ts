/** Wraps async controller operations to ensure errors propagate cleanly. */
export async function catchAsync<T>(operation: () => Promise<T>): Promise<T> {
  return await operation();
}
