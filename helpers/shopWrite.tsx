import { db } from "./db";
import type { Json } from "./schema";
import { schema } from "../endpoints/shop_POST.schema";

type Input = { payload: Json } | { backupId: string };

/** Apply one revision and its restore points together or leave both unchanged. */
export async function shopWrite(userId: number, expected: number, input: Input, restoring = false) {
  return db.transaction().execute(async (tx) => {
    const now = new Date();
    const old = await tx.selectFrom("shopData").select(["revision", "payload"])
      .where("userId", "=", userId).forUpdate().executeTakeFirst();
    if ((old?.revision ?? 0) !== expected) return { kind: "conflict" } as const;

    let payload: Json;
    if ("backupId" in input) {
      const backup = await tx.selectFrom("shopBackups").select("payload")
        .where("userId", "=", userId).where("id", "=", input.backupId).executeTakeFirst();
      if (!backup) return { kind: "missing" } as const;
      const parsed = schema.safeParse({ revision: expected, payload: backup.payload });
      if (!parsed.success) return { kind: "invalid" } as const;
      payload = parsed.data.payload;
    } else {
      payload = input.payload;
    }

    const revision = expected + 1;
    if (old) {
      await tx.updateTable("shopData").set({ payload, revision, updatedAt: now })
        .where("userId", "=", userId).execute();
    } else {
      const created = await tx.insertInto("shopData")
        .values({ userId, payload, revision, updatedAt: now })
        .onConflict((oc) => oc.column("userId").doNothing())
        .returning("revision").executeTakeFirst();
      if (!created) return { kind: "conflict" } as const;
    }

    if (restoring && old) {
      await tx.insertInto("shopBackups").values({
        userId, backupKey: "before_restore:" + old.revision,
        kind: "before_restore", revision: old.revision, payload: old.payload, createdAt: now,
      }).execute();
    }
    const day = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Ho_Chi_Minh" }).format(now);
    await tx.insertInto("shopBackups").values({
      userId, backupKey: "daily:" + day, kind: "daily", revision, payload, createdAt: now,
    }).onConflict((oc) => oc.columns(["userId", "backupKey"]).doUpdateSet({
      revision, payload, createdAt: now,
    })).execute();

    for (const [kind, keep] of [["daily", 30], ["before_restore", 10]] as const) {
      await tx.deleteFrom("shopBackups").where("userId", "=", userId).where("kind", "=", kind)
        .where("id", "in", tx.selectFrom("shopBackups").select("id")
          .where("userId", "=", userId).where("kind", "=", kind)
          .orderBy("createdAt", "desc").orderBy("id", "desc").offset(keep))
        .execute();
    }
    return { kind: "ok", revision } as const;
  });
}