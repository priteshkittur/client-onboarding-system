import { config } from "dotenv";
import { getDb } from "@/db";
import {
  activities,
  clients,
  onboardingTasks,
  performanceMetrics,
  teamMembers,
} from "@/db/schema";

config({ path: ".env.local" });

const memberData = [
  { name: "Jordan Lee", email: "jordan.lee@example.com", role: "Account Director" },
  { name: "Morgan Chen", email: "morgan.chen@example.com", role: "Client Success Manager" },
  { name: "Casey Patel", email: "casey.patel@example.com", role: "Project Manager" },
  { name: "Riley Brooks", email: "riley.brooks@example.com", role: "Account Manager" },
  { name: "Avery Nguyen", email: "avery.nguyen@example.com", role: "Client Success Manager" },
  { name: "Quinn Rivera", email: "quinn.rivera@example.com", role: "Account Manager" },
];

const clientData = [
  ["Maya Thompson", "Northstar Analytics", "maya@northstar.example", "active", "Growth", "4800", 0],
  ["Elliot Foster", "Juniper & Co.", "elliot@juniper.example", "onboarding", "Launch", "2600", 2],
  ["Nina Park", "Cedar House Studio", "nina@cedarhouse.example", "active", "Scale", "7200", 1],
  ["Theo Bennett", "Brightline Health", "theo@brightline.example", "lead", "Growth", "3900", 3],
  ["Amara Okafor", "Common Ground Foods", "amara@commonground.example", "active", "Growth", "5100", 4],
  ["Lucas Meyer", "Blue Peak Software", "lucas@bluepeak.example", "onboarding", "Scale", "8400", 0],
  ["Sofia Alvarez", "Morrow & Finch", "sofia@morrowfinch.example", "active", "Launch", "2200", 5],
  ["Henry Wilson", "Kindred Learning", "henry@kindred.example", "offboarded", "Growth", "3400", 2],
  ["Priya Shah", "Wild Fern Market", "priya@wildfern.example", "active", "Scale", "6800", 1],
  ["Caleb Johnson", "Ironwood Robotics", "caleb@ironwood.example", "lead", "Enterprise", "12500", 3],
  ["Zoe Kim", "Little Harbor Travel", "zoe@littleharbor.example", "onboarding", "Growth", "4300", 4],
  ["Gabriel Santos", "Sunroom Creative", "gabriel@sunroom.example", "active", "Launch", "2400", 5],
  ["Isla Campbell", "Redwood Finance", "isla@redwoodfinance.example", "active", "Enterprise", "14800", 0],
  ["Owen Murphy", "Paper Plane Press", "owen@paperplane.example", "onboarding", "Launch", "1900", 2],
  ["Leila Hassan", "Atlas Home Goods", "leila@atlashome.example", "active", "Growth", "4600", 1],
  ["Miles Turner", "Driftwood Ventures", "miles@driftwood.example", "lead", "Scale", "7900", 3],
  ["Chloe Martin", "Open Field Agriculture", "chloe@openfield.example", "active", "Growth", "5300", 4],
  ["Arjun Desai", "Silverline Mobility", "arjun@silverline.example", "onboarding", "Enterprise", "11200", 5],
  ["Emma Clarke", "Studio Lumen", "emma@studiolumen.example", "active", "Launch", "2800", 0],
  ["Noah Williams", "Everwell Nutrition", "noah@everwell.example", "offboarded", "Growth", "3600", 2],
  ["Freya Olsen", "Tidal Works", "freya@tidalworks.example", "active", "Scale", "7600", 1],
  ["David Kimani", "Cobalt Security", "david@cobaltsecurity.example", "lead", "Enterprise", "13500", 3],
  ["Lily Zhang", "Sunday Supply", "lily@sundaysupply.example", "onboarding", "Growth", "4100", 4],
  ["Mateo Costa", "Golden Hour Events", "mateo@goldenhour.example", "active", "Launch", "2500", 5],
  ["Ada Robinson", "Fieldnote Research", "ada@fieldnote.example", "active", "Scale", "6500", 0],
] as const;

const taskTitles = [
  "Schedule kickoff meeting",
  "Collect brand and company assets",
  "Confirm project goals and success metrics",
];

const activityNotes = [
  "Shared the onboarding overview and welcome packet.",
  "Confirmed project contacts and communication preferences.",
  "Reviewed current priorities and upcoming milestones.",
];

const monthOffsets = [-5, -4, -3, -2, -1, 0];

function monthStart(offset: number) {
  const date = new Date();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + offset);
  return date.toISOString().slice(0, 10);
}

async function seed() {
  const db = getDb();

  await db.delete(performanceMetrics);
  await db.delete(activities);
  await db.delete(onboardingTasks);
  await db.delete(clients);
  await db.delete(teamMembers);

  const insertedMembers = await db
    .insert(teamMembers)
    .values([...memberData])
    .returning({ id: teamMembers.id });

  const insertedClients = await db
    .insert(clients)
    .values(
      clientData.map(([name, company, email, status, plan, monthlyValue, assignedIndex]) => ({
        name,
        company,
        email,
        status,
        plan,
        monthlyValue,
        assignedTo: insertedMembers[assignedIndex].id,
      })),
    )
    .returning({
      id: clients.id,
      monthlyValue: clients.monthlyValue,
      status: clients.status,
    });

  await db.insert(onboardingTasks).values(
    insertedClients.flatMap((client, clientIndex) =>
      taskTitles.map((title, taskIndex) => {
        const dueDate = new Date();
        dueDate.setUTCDate(dueDate.getUTCDate() + 7 * (taskIndex + 1));
        const status =
          client.status === "active" || taskIndex === 0
            ? "completed"
            : taskIndex === 1 && clientIndex % 2 === 0
              ? "in_progress"
              : "pending";

        return {
          clientId: client.id,
          title,
          status,
          dueDate: dueDate.toISOString().slice(0, 10),
          completedAt: status === "completed" ? new Date() : null,
        };
      }),
    ),
  );

  await db.insert(activities).values(
    insertedClients.map((client, index) => ({
      clientId: client.id,
      type: index % 2 === 0 ? "meeting" : "update",
      note: activityNotes[index % activityNotes.length],
      createdAt: new Date(Date.now() - index * 86_400_000),
    })),
  );

  await db.insert(performanceMetrics).values(
    insertedClients.flatMap((client, clientIndex) =>
      monthOffsets.map((offset) => {
        const monthIndex = offset + 5;
        const monthlyValue = Number(client.monthlyValue);
        const variation = 0.94 + ((clientIndex * 7 + monthIndex * 3) % 13) / 100;

        return {
          clientId: client.id,
          month: monthStart(offset),
          satisfactionScore: 3 + ((clientIndex + monthIndex) % 3),
          deliveredOnTime: (clientIndex + monthIndex) % 7 !== 0,
          revenue: (monthlyValue * variation).toFixed(2),
        };
      }),
    ),
  );

  console.info(
    `Seeded ${insertedClients.length} clients, ${insertedMembers.length} team members, and ${insertedClients.length * monthOffsets.length} monthly performance metrics.`,
  );
}

seed().catch((error: unknown) => {
  console.error("Database seed failed:", error);
  process.exitCode = 1;
});
