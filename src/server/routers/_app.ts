import { router } from "@/server/trpc";
import { clientsRouter } from "@/server/routers/clients";

export const appRouter = router({
  clients: clientsRouter,
});

export type AppRouter = typeof appRouter;
