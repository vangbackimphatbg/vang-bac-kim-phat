import { z } from "zod";
import superjson from "superjson";
import { schema as shopSchema } from "../shop_POST.schema";

export const schema = z.union([
  z.object({ revision: shopSchema.shape.revision, backupId: z.string().regex(/^[1-9][0-9]{0,17}$/) }).strict(),
  shopSchema.strict(),
]);
export type OutputType = { revision: number };

export async function postShopRestore(input: z.input<typeof schema>) {
  const response = await fetch("/_api/shop/restore", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: superjson.stringify(input),
  });
  if (!response.ok) {
    const message = response.status === 409 ? "Dữ liệu đã đổi. Tải lại trang trước khi khôi phục." :
      response.status === 413 ? "Tệp vượt giới hạn 4 MB." :
      response.status === 401 ? "Phiên đã hết hạn. Hãy đăng nhập lại." :
      response.status === 404 ? "Bản sao lưu này đã hết hạn." :
      response.status === 422 ? "Bản sao lưu không hợp lệ." : "Không khôi phục được dữ liệu.";
    throw new Error(message);
  }
  return superjson.parse<OutputType>(await response.text());
}