import superjson from "superjson";
import { getServerUserSession } from "./getServerUserSession";
import { NotAuthenticatedError } from "./getSetServerSession";

function reply(value: unknown, status = 200) {
  return new Response(superjson.stringify(value), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" },
  });
}

export async function shopAccess(request: Request, action: (userId: number, replyJson: typeof reply) => Promise<Response>) {
  try {
    const { user } = await getServerUserSession(request);
    if (user.role !== "admin") return reply({ error: "Chưa được cấp quyền quản trị." }, 403);
    return await action(user.id, reply);
  } catch (error) {
    if (error instanceof NotAuthenticatedError) return reply({ error: "Cần đăng nhập." }, 401);
    console.error("Shop request failed", error instanceof Error ? error.name : "unknown");
    return reply({ error: "Máy chủ chưa xử lý được yêu cầu. Vui lòng thử lại." }, 500);
  }
}