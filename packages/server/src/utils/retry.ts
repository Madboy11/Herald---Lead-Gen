export async function withRetry<T>(
  operation: () => Promise<T>,
  options: { maxRetries?: number; baseDelay?: number; timeout?: number } = {}
): Promise<T> {
  const maxRetries = options.maxRetries ?? 3;
  const baseDelay = options.baseDelay ?? 1000;
  const timeoutMs = options.timeout;

  const runOperation = async (): Promise<T> => {
    if (timeoutMs) {
      return Promise.race([
        operation(),
        new Promise<T>((_, reject) => setTimeout(() => reject(new Error('Operation timeout')), timeoutMs))
      ]);
    }
    return operation();
  };

  let attempt = 0;
  while (attempt < maxRetries) {
    try {
      return await runOperation();
    } catch (error) {
      attempt++;
      if (attempt >= maxRetries) throw error;
      const delay = baseDelay * Math.pow(2, attempt - 1);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  throw new Error("Unreachable");
}
