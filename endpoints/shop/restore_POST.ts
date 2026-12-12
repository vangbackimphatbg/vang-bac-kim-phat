import { shopAccess } from "../../helpers/shopAccess";
import { shopBody } from "../../helpers/shopBody";
import { shopWrite } from "../../helpers/shopWrite";
import { schema } from "./restore_POST.schema";

export async function handle(request: Request) {
  return shopAccess(request, async (userId, reply) => {
    const body = await shopBody(request);
    if ("status" in body) return reply({ error: "Không đọc được bản sao." }, body.status);
    const parsed = schema.safeParse(body.value);
    if (!parsed.success) return reply({ error: "Bản sao lưu không hợp lệ." }, 422);
    const input = parsed.data;
    const result = await shopWrite(userId, input.revision, input, true);
    if (result.kind === "ok") return reply({ revision: result.revision });
    if (result.kind === "missing") return reply({ error: "Không tìm thấy bản sao lưu." }, 404);
    if (result.kind === "invalid") return reply({ error: "Bản sao lưu không hợp lệ." }, 422);
    return reply({ error: "Dữ liệu đã thay đổi trên thiết bị khác." }, 409);
  });
}