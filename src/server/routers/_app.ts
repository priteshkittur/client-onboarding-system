import { router } from "@/server/trpc";
import { clientsRouter } from "@/server/routers/clients";
import { tasksRouter } from "@/server/routers/tasks";
import { analyticsRouter } from "@/server/routers/analytics";

export const appRouter = router({
  clients: clientsRouter,
  tasks: tasksRouter,
  analytics: analyticsRouter,
});

export type AppRouter = typeof appRouter;
