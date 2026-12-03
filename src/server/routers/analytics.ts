import { count, desc, eq, sql, sum } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { clients, onboardingTasks, performanceMetrics } from "@/db/schema";
import { publicProcedure, router } from "@/server/trpc";

const statusNames = ["lead", "onboarding", "active", "offboarded"] as const;

export const analyticsRouter = router({
  summary: publicProcedure.query(async () => {
    const db = getDb();
    const [clientCounts, taskCounts, monthlyValue] = await Promise.all([
      db
        .select({ status: clients.status, count: count() })
        .from(clients)
        .groupBy(clients.status),
      db
        .select({
          total: count(),
          completed: sum(
            sql<number>`case when ${onboardingTasks.status} = 'completed' then 1 else 0 end`,
          ),
        })
        .from(onboardingTasks),
      db
        .select({ total: sum(clients.monthlyValue) })
        .from(clients)
        .where(eq(clients.status, "active")),
    ]);

    const countsByStatus: Record<(typeof statusNames)[number], number> = {
      lead: 0,
      onboarding: 0,
      active: 0,
      offboarded: 0,
    };
    for (const row of clientCounts) {
      countsByStatus[row.status] = row.count;
    }

    return {
      totalClients: Object.values(countsByStatus).reduce(
        (total, value) => total + (value ?? 0),
        0,
      ),
      leads: countsByStatus.lead ?? 0,
      onboarding: countsByStatus.onboarding ?? 0,
      active: countsByStatus.active ?? 0,
      offboarded: countsByStatus.offboarded ?? 0,
      activeMonthlyValue: Number(monthlyValue[0]?.total ?? 0),
      totalTasks: taskCounts[0]?.total ?? 0,
      completedTasks: Number(taskCounts[0]?.completed ?? 0),
    };
  }),

  revenueByMonth: publicProcedure
    .input(
      z
        .object({
          limit: z.number().int().min(1).max(60).default(12),
        })
        .optional(),
    )
    .query(async ({ input }) => {
      const rows = await getDb()
        .select({
          month: performanceMetrics.month,
          revenue: sum(performanceMetrics.revenue),
        })
        .from(performanceMetrics)
        .groupBy(performanceMetrics.month)
        .orderBy(desc(performanceMetrics.month))
        .limit(input?.limit ?? 12);

      return rows.reverse().map(({ month, revenue }) => ({
        month,
        revenue: Number(revenue ?? 0),
      }));
    }),

  clientsByStatus: publicProcedure.query(async () => {
    const rows = await getDb()
      .select({ status: clients.status, count: count() })
      .from(clients)
      .groupBy(clients.status);
    const counts = new Map(rows.map(({ status, count: total }) => [status, total]));

    return statusNames.map((status) => ({
      status,
      count: counts.get(status) ?? 0,
    }));
  }),

  onboardingCompletionRate: publicProcedure.query(async () => {
    const [result] = await getDb()
      .select({
        total: count(),
        completed: sum(
          sql<number>`case when ${onboardingTasks.status} = 'completed' then 1 else 0 end`,
        ),
      })
      .from(onboardingTasks)
      .innerJoin(clients, eq(onboardingTasks.clientId, clients.id))
      .where(eq(clients.status, "onboarding"));

    const totalTasks = result?.total ?? 0;
    const completedTasks = Number(result?.completed ?? 0);

    return {
      rate: totalTasks === 0 ? 0 : (completedTasks / totalTasks) * 100,
      completedTasks,
      totalTasks,
    };
  }),
});
