import superjson from "superjson";

export async function handle() {
  return new Response(superjson.stringify({ message: "Trang vận hành chỉ mở cho tài khoản đã được cấp quyền." }), {
    status: 403,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}