import { and, eq, sql } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { getDb } from "@/db";
import { activities, clients, onboardingTasks } from "@/db/schema";
import { publicProcedure, router } from "@/server/trpc";

const offboardingTaskTitles = [
  "Complete final project handoff",
  "Transfer account files and access",
  "Schedule a closing review",
  "Revoke workspace access",
];

export const tasksRouter = router({
  toggle: publicProcedure
    .input(z.object({ taskId: z.string().uuid() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const [existingTask] = await db
        .select()
        .from(onboardingTasks)
        .where(eq(onboardingTasks.id, input.taskId))
        .limit(1);

      if (!existingTask) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Onboarding task not found.",
        });
      }

      const nextStatus =
        existingTask.status === "completed" ? "pending" : "completed";
      const [updatedTask] = await db.batch([
        db
          .update(onboardingTasks)
          .set({
            status: nextStatus,
            completedAt: nextStatus === "completed" ? new Date() : null,
          })
          .where(eq(onboardingTasks.id, input.taskId))
          .returning(),
        ...(existingTask.taskType === "offboarding"
          ? [
              db
                .update(clients)
                .set({
                  status: sql`case
                    when ${clients.status} = 'offboarded'
                      and exists (
                        select 1
                        from ${onboardingTasks}
                        where ${onboardingTasks.clientId} = ${existingTask.clientId}
                          and ${onboardingTasks.taskType} = 'offboarding'
                          and ${onboardingTasks.status} != 'completed'
                      )
                        then 'active'::client_status
                    when exists (
                      select 1
                      from ${onboardingTasks}
                      where ${onboardingTasks.clientId} = ${existingTask.clientId}
                        and ${onboardingTasks.taskType} = 'offboarding'
                    ) and not exists (
                      select 1
                      from ${onboardingTasks}
                      where ${onboardingTasks.clientId} = ${existingTask.clientId}
                        and ${onboardingTasks.taskType} = 'offboarding'
                        and ${onboardingTasks.status} != 'completed'
                    )
                      then 'offboarded'::client_status
                    else ${clients.status}
                  end`,
                })
                .where(eq(clients.id, existingTask.clientId))
                .returning({ id: clients.id }),
            ]
          : []),
        db.insert(activities).values({
          clientId: existingTask.clientId,
          type: "task_updated",
          note: `${nextStatus === "completed" ? "Completed" : "Reopened"} ${existingTask.taskType} task: ${existingTask.title}`,
        }),
      ]);

      return updatedTask[0];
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
          taskType: "onboarding",
          title: input.title,
          dueDate: input.dueDate ?? null,
          status: "pending",
        })
        .returning();

      return task;
    }),

  startOffboarding: publicProcedure
    .input(z.object({ clientId: z.string().uuid() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const [client] = await db
        .select({ id: clients.id })
        .from(clients)
        .where(eq(clients.id, input.clientId))
        .limit(1);

      if (!client) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Client not found.",
        });
      }

      const existingTasks = await db
        .select()
        .from(onboardingTasks)
        .where(
          and(
            eq(onboardingTasks.clientId, input.clientId),
            eq(onboardingTasks.taskType, "offboarding"),
          ),
        );

      if (existingTasks.length > 0) {
        return existingTasks;
      }

      const [createdTasks] = await db.batch([
        db
          .insert(onboardingTasks)
          .values(
            offboardingTaskTitles.map((title) => ({
              clientId: input.clientId,
              taskType: "offboarding",
              title,
              status: "pending",
            })),
          )
          .returning(),
        db.insert(activities).values({
          clientId: input.clientId,
          type: "offboarding_started",
          note: "Started the four-step offboarding checklist.",
        }),
      ]);

      return createdTasks;
    }),
});
