import superjson from "superjson";

/** Limit UTF-8 request size before parsing it. */
export async function shopBody(request: Request): Promise<{ value: unknown } | { status: 400 | 413 }> {
  const limit = 4_000_000;
  if (Number(request.headers.get("content-length")) > limit) return { status: 413 };
  if (!request.body) return { status: 400 };
  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let text = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) {
        await reader.cancel().catch(() => undefined);
        return { status: 413 };
      }
      text += decoder.decode(value, { stream: true });
    }
    return { value: superjson.parse(text + decoder.decode()) };
  } catch {
    return { status: 400 };
  } finally {
    reader.releaseLock();
  }
}