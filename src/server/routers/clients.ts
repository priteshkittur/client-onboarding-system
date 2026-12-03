import { desc } from "drizzle-orm";
import { router, publicProcedure } from "@/server/trpc";
import { getDb } from "@/db";
import { clients } from "@/db/schema";

export const clientsRouter = router({
  list: publicProcedure.query(async () => {
    const db = getDb();
    return db.select().from(clients).orderBy(desc(clients.createdAt));
  }),
});
