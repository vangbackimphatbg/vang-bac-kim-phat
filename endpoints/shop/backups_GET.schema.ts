import { z } from "zod";
import superjson from "superjson";

export const schema = z.object({});
export type OutputType = { backups: { id: string; revision: number; kind: string; createdAt: Date }[] };

export async function getShopBackups(signal?: AbortSignal) {
  const response = await fetch("/_api/shop/backups", { signal, cache: "no-store" });
  if (!response.ok) throw new Error("Không tải được danh sách bản sao lưu.");
  return superjson.parse<OutputType>(await response.text());
}