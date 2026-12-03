import { config } from "dotenv";
import { inArray } from "drizzle-orm";
import { getDb } from "@/db";
import { activities, clients, onboardingTasks } from "@/db/schema";

config({ path: ".env.local" });

const sampleClients = [
  {
    name: "Maya Thompson",
    company: "Northstar Analytics",
    email: "maya@northstar.example",
    status: "onboarding",
    plan: "Growth",
    monthlyValue: "4800.00",
  },
  {
    name: "Elliot Foster",
    company: "Juniper & Co.",
    email: "elliot@juniper.example",
    status: "onboarding",
    plan: "Launch",
    monthlyValue: "2600.00",
  },
  {
    name: "Nina Park",
    company: "Cedar House Studio",
    email: "nina@cedarhouse.example",
    status: "active",
    plan: "Scale",
    monthlyValue: "7200.00",
  },
  {
    name: "Theo Bennett",
    company: "Brightline Health",
    email: "theo@brightline.example",
    status: "lead",
    plan: "Growth",
    monthlyValue: "3900.00",
  },
  {
    name: "Amara Okafor",
    company: "Common Ground Foods",
    email: "amara@commonground.example",
    status: "active",
    plan: "Growth",
    monthlyValue: "5100.00",
  },
  {
    name: "Lucas Meyer",
    company: "Blue Peak Software",
    email: "lucas@bluepeak.example",
    status: "onboarding",
    plan: "Scale",
    monthlyValue: "8400.00",
  },
] as const;

const taskTitles = [
  "Schedule kickoff meeting",
  "Complete client intake questionnaire",
  "Share brand assets and access",
  "Confirm goals and success metrics",
  "Set up the client workspace",
  "Schedule the first progress review",
];

async function seedDashboardSamples() {
  const db = getDb();
  const sampleEmails = sampleClients.map((client) => client.email);
  const existing = await db
    .select({ email: clients.email })
    .from(clients)
    .where(inArray(clients.email, sampleEmails));
  const existingEmails = new Set(existing.map((client) => client.email));
  const newClients = sampleClients.filter(
    (client) => !existingEmails.has(client.email),
  );

  if (newClients.length === 0) {
    console.info("All six dashboard sample clients already exist; nothing to add.");
    return;
  }

  const inserted = await db
    .insert(clients)
    .values(
      newClients.map((client) => ({
        ...client,
        assignedTo: null,
      })),
    )
    .returning({
      id: clients.id,
      name: clients.name,
      company: clients.company,
      status: clients.status,
    });

  await db.insert(onboardingTasks).values(
    inserted
      .filter((client) => client.status === "onboarding")
      .flatMap((client) =>
        taskTitles.map((title) => ({
          clientId: client.id,
          title,
          status: "pending",
        })),
      ),
  );

  await db.insert(activities).values(
    inserted.map((client, index) => ({
      clientId: client.id,
      type: "client_added",
      note: `${client.company} added to the workspace.`,
      createdAt: new Date(Date.now() - index * 3_600_000),
    })),
  );

  console.info(`Added ${inserted.length} sample clients to the workspace.`);
}

seedDashboardSamples().catch((error: unknown) => {
  console.error("Could not add dashboard sample clients:", error);
  process.exitCode = 1;
});
