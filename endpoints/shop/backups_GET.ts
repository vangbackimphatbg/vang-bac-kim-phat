import { db } from "../../helpers/db";
import { shopAccess } from "../../helpers/shopAccess";

export async function handle(request: Request) {
  return shopAccess(request, async (userId, reply) => {
    const backups = await db.selectFrom("shopBackups").select(["id", "revision", "kind", "createdAt"])
      .where("userId", "=", userId).orderBy("createdAt", "desc").orderBy("id", "desc").limit(40).execute();
    return reply({ backups });
  });
}