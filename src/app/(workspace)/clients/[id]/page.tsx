import { notFound } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { ClientDetailTabs } from "@/components/client-detail-tabs";
import { getDb } from "@/db";
import {
  activities,
  clients,
  onboardingTasks,
  performanceMetrics,
  teamMembers,
} from "@/db/schema";

type ClientDetailPageProps = {
  params: { id: string };
};

export default async function ClientDetailPage({ params }: ClientDetailPageProps) {
  if (!z.string().uuid().safeParse(params.id).success) notFound();

  const db = getDb();
  const [client] = await db
    .select()
    .from(clients)
    .where(eq(clients.id, params.id))
    .limit(1);

  if (!client) notFound();

  const [tasks, clientActivities, metrics, assignedMembers] = await Promise.all([
    db
      .select()
      .from(onboardingTasks)
      .where(eq(onboardingTasks.clientId, client.id)),
    db
      .select()
      .from(activities)
      .where(eq(activities.clientId, client.id))
      .orderBy(desc(activities.createdAt)),
    db
      .select()
      .from(performanceMetrics)
      .where(eq(performanceMetrics.clientId, client.id))
      .orderBy(performanceMetrics.month),
    client.assignedTo
      ? db
          .select({
            name: teamMembers.name,
            email: teamMembers.email,
            role: teamMembers.role,
          })
          .from(teamMembers)
          .where(eq(teamMembers.id, client.assignedTo))
          .limit(1)
      : Promise.resolve([]),
  ]);

  return (
    <ClientDetailTabs
      activities={clientActivities}
      assignedMember={assignedMembers[0] ?? null}
      client={client}
      metrics={metrics}
      tasks={tasks}
    />
  );
}
