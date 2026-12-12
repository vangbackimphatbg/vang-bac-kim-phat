import { db } from "../helpers/db";
import { shopAccess } from "../helpers/shopAccess";

export async function handle(request: Request) {
  return shopAccess(request, async (userId, reply) => {
    const row = await db.selectFrom("shopData").select(["payload", "revision", "updatedAt"])
      .where("userId", "=", userId).executeTakeFirst();
    return reply(row ?? { payload: null, revision: 0, updatedAt: null });
  });
}