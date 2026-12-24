export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: { "Content-Type": "application/json", ...init.headers },
    // A caller-provided signal controls cancellation in place of the default timeout.
    signal: init.signal ?? AbortSignal.timeout(12000),
  });
  if (!response.ok) {
    let message = `Request failed (${response.status}).`;
    try {
      const body = await response.json();
      message =
        typeof body.detail === "string"
          ? body.detail
          : body.detail
              ?.map(
                (e: { loc: string[]; msg: string }) =>
                  `${e.loc.slice(1).join(".")}: ${e.msg}`,
              )
              .join("; ") || message;
    } catch {
      // Keep the HTTP status when the error body is unreadable or has an unexpected shape.
    }
    throw new Error(message);
  }
  return response.json();
}
