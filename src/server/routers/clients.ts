import { randomUUID } from "node:crypto";
import { and, desc, eq, ilike, or } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { getDb } from "@/db";
import { clients, onboardingTasks } from "@/db/schema";
import { publicProcedure, router } from "@/server/trpc";

const clientStatusSchema = z.enum([
  "lead",
  "onboarding",
  "active",
  "offboarded",
]);

const defaultOnboardingTasks = [
  "Schedule kickoff meeting",
  "Complete client intake questionnaire",
  "Share brand assets and access",
  "Confirm goals and success metrics",
  "Set up the client workspace",
  "Schedule the first progress review",
];

export const clientsRouter = router({
  list: publicProcedure
    .input(
      z
        .object({
          search: z.string().trim().max(200).optional(),
          status: clientStatusSchema.optional(),
        })
        .optional(),
    )
    .query(async ({ input }) => {
      const db = getDb();
      const filters = [];

      if (input?.search) {
        const searchTerm = `%${input.search}%`;
        filters.push(
          or(
            ilike(clients.name, searchTerm),
            ilike(clients.company, searchTerm),
            ilike(clients.email, searchTerm),
          ),
        );
      }

      if (input?.status) {
        filters.push(eq(clients.status, input.status));
      }

      return db
        .select()
        .from(clients)
        .where(filters.length > 0 ? and(...filters) : undefined)
        .orderBy(desc(clients.createdAt));
    }),

  getById: publicProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ input }) => {
      const [client] = await getDb()
        .select()
        .from(clients)
        .where(eq(clients.id, input.id))
        .limit(1);

      if (!client) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Client not found.",
        });
      }

      return client;
    }),

  create: publicProcedure
    .input(
      z.object({
        name: z.string().trim().min(1).max(200),
        company: z.string().trim().min(1).max(200),
        email: z.string().trim().email().max(320),
        plan: z.string().trim().min(1).max(100),
        monthlyValue: z.number().finite().min(0).max(9_999_999_999.99),
        assignedTo: z.string().uuid().nullable().optional(),
      }),
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const clientId = randomUUID();
      const [createdClients] = await db.batch([
        db
          .insert(clients)
          .values({
            id: clientId,
            ...input,
            status: "onboarding",
            monthlyValue: input.monthlyValue.toFixed(2),
            assignedTo: input.assignedTo ?? null,
          })
          .returning(),
        db.insert(onboardingTasks).values(
          defaultOnboardingTasks.map((title) => ({
            clientId,
            title,
            status: "pending",
          })),
        ),
      ]);

      return createdClients[0];
    }),

  updateStatus: publicProcedure
    .input(
      z.object({
        id: z.string().uuid(),
        status: clientStatusSchema,
      }),
    )
    .mutation(async ({ input }) => {
      const [client] = await getDb()
        .update(clients)
        .set({ status: input.status })
        .where(eq(clients.id, input.id))
        .returning();

      if (!client) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Client not found.",
        });
      }

      return client;
    }),
});
