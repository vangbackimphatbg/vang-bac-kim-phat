import { shopAccess } from "../helpers/shopAccess";
import { shopBody } from "../helpers/shopBody";
import { shopWrite } from "../helpers/shopWrite";
import { schema } from "./shop_POST.schema";

export async function handle(request: Request) {
  return shopAccess(request, async (userId, reply) => {
    const body = await shopBody(request);
    if ("status" in body) return reply({ error: body.status === 413 ? "Dữ liệu vượt giới hạn lưu." : "Yêu cầu không hợp lệ." }, body.status);
    const input = schema.safeParse(body.value);
    if (!input.success) return reply({ error: "Dữ liệu không đúng định dạng hoặc vượt giới hạn số bản ghi." }, 422);
    const result = await shopWrite(userId, input.data.revision, { payload: input.data.payload });
    if (result.kind === "ok") return reply({ revision: result.revision });
    return reply({ error: "Dữ liệu đã thay đổi trên thiết bị khác." }, 409);
  });
}