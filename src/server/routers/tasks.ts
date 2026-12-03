import { eq, sql } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { getDb } from "@/db";
import { onboardingTasks } from "@/db/schema";
import { publicProcedure, router } from "@/server/trpc";

export const tasksRouter = router({
  toggle: publicProcedure
    .input(z.object({ taskId: z.string().uuid() }))
    .mutation(async ({ input }) => {
      const [task] = await getDb()
        .update(onboardingTasks)
        .set({
          status: sql<string>`case when ${onboardingTasks.status} = 'completed' then 'pending' else 'completed' end`,
        })
        .where(eq(onboardingTasks.id, input.taskId))
        .returning();

      if (!task) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Onboarding task not found.",
        });
      }

      return task;
    }),

  add: publicProcedure
    .input(
      z.object({
        clientId: z.string().uuid(),
        title: z.string().trim().min(1).max(300),
        dueDate: z.string().date().nullable().optional(),
      }),
    )
    .mutation(async ({ input }) => {
      const [task] = await getDb()
        .insert(onboardingTasks)
        .values({
          clientId: input.clientId,
          title: input.title,
          dueDate: input.dueDate ?? null,
          status: "pending",
        })
        .returning();

      return task;
    }),
});
