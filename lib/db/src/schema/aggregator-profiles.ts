import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const aggregatorProfilesTable = pgTable("aggregator_profiles", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }).unique(),
  region: text("region"),
  totalRecruited: text("total_recruited").notNull().default("0"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertAggregatorProfileSchema = createInsertSchema(aggregatorProfilesTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  totalRecruited: true,
});

export type InsertAggregatorProfile = z.infer<typeof insertAggregatorProfileSchema>;
export type AggregatorProfile = typeof aggregatorProfilesTable.$inferSelect;
