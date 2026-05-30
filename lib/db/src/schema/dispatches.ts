import { pgTable, text, timestamp, uuid, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { ordersTable } from "./orders";
import { usersTable } from "./users";

export const dispatchesTable = pgTable("dispatches", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderId: uuid("order_id").notNull().references(() => ordersTable.id, { onDelete: "cascade" }),
  supplierId: uuid("supplier_id").references(() => usersTable.id, { onDelete: "set null" }),
  agentId: uuid("agent_id").references(() => usersTable.id, { onDelete: "set null" }),
  supplierDistanceKm: decimal("supplier_distance_km", { precision: 8, scale: 2 }),
  agentDistanceKm: decimal("agent_distance_km", { precision: 8, scale: 2 }),
  routingNotes: text("routing_notes"),
  dispatchedAt: timestamp("dispatched_at", { withTimezone: true }),
  deliveredAt: timestamp("delivered_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertDispatchSchema = createInsertSchema(dispatchesTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertDispatch = z.infer<typeof insertDispatchSchema>;
export type Dispatch = typeof dispatchesTable.$inferSelect;
