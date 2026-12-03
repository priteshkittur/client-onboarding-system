import {
  boolean,
  date,
  integer,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const clientStatus = pgEnum("client_status", [
  "lead",
  "onboarding",
  "active",
  "offboarded",
]);

export const teamMembers = pgTable("team_members", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  role: text("role").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const clients = pgTable("clients", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  company: text("company").notNull(),
  email: text("email").notNull().unique(),
  status: clientStatus("status").notNull().default("lead"),
  plan: text("plan").notNull(),
  monthlyValue: numeric("monthly_value", { precision: 12, scale: 2 })
    .notNull()
    .default("0"),
  assignedTo: uuid("assigned_to").references(() => teamMembers.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const onboardingTasks = pgTable("onboarding_tasks", {
  id: uuid("id").defaultRandom().primaryKey(),
  clientId: uuid("client_id")
    .notNull()
    .references(() => clients.id, { onDelete: "cascade" }),
  taskType: text("task_type").notNull().default("onboarding"),
  title: text("title").notNull(),
  status: text("status").notNull().default("pending"),
  dueDate: date("due_date"),
  completedAt: timestamp("completed_at", { withTimezone: true }),
});

export const activities = pgTable("activities", {
  id: uuid("id").defaultRandom().primaryKey(),
  clientId: uuid("client_id")
    .notNull()
    .references(() => clients.id, { onDelete: "cascade" }),
  type: text("type").notNull(),
  note: text("note").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const performanceMetrics = pgTable("performance_metrics", {
  id: uuid("id").defaultRandom().primaryKey(),
  clientId: uuid("client_id")
    .notNull()
    .references(() => clients.id, { onDelete: "cascade" }),
  month: date("month").notNull(),
  satisfactionScore: integer("satisfaction_score").notNull(),
  deliveredOnTime: boolean("delivered_on_time").notNull(),
  revenue: numeric("revenue", { precision: 12, scale: 2 }).notNull(),
});
