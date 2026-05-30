import { pgTable, text, timestamp, uuid, decimal, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const productCategoryEnum = pgEnum("product_category", [
  "cooking_oils",
  "grains_staples",
  "spices_seasonings",
  "soup_ingredients",
  "packaged_goods",
  "drinks_beverages",
  "other",
]);

export const productsTable = pgTable("products", {
  id: uuid("id").primaryKey().defaultRandom(),
  supplierId: uuid("supplier_id").references(() => usersTable.id, { onDelete: "set null" }),
  name: text("name").notNull(),
  category: productCategoryEnum("category").notNull().default("other"),
  description: text("description"),
  unit: text("unit").notNull(),
  basePrice: decimal("base_price", { precision: 12, scale: 2 }).notNull(),
  imageUrl: text("image_url"),
  isActive: text("is_active").notNull().default("true"),
  tags: text("tags").array(),
  state: text("state"),
  city: text("city"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertProductSchema = createInsertSchema(productsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof productsTable.$inferSelect;
