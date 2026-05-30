import { Router, type IRouter } from "express";
import { z } from "zod";
import { eq, and, ilike, or } from "drizzle-orm";
import { db } from "@workspace/db";
import { productsTable } from "@workspace/db";
import { authenticate, requireRole } from "../middlewares/auth";

const router: IRouter = Router();

const CreateProductBody = z.object({
  name: z.string().min(1),
  category: z.enum(["cooking_oils", "grains_staples", "spices_seasonings", "soup_ingredients", "packaged_goods", "drinks_beverages", "other"]).default("other"),
  description: z.string().optional(),
  unit: z.string().min(1),
  basePrice: z.string().regex(/^\d+(\.\d{1,2})?$/, "Must be a valid price"),
  imageUrl: z.string().url().optional(),
  tags: z.array(z.string()).optional(),
  state: z.string().optional(),
  city: z.string().optional(),
});

const UpdateProductBody = CreateProductBody.partial();

router.get("/products", async (req, res): Promise<void> => {
  const { category, search, supplierId, state, city } = req.query as Record<string, string>;

  const conditions = [eq(productsTable.isActive, "true")];

  if (category) {
    conditions.push(eq(productsTable.category, category as never));
  }

  if (supplierId) {
    conditions.push(eq(productsTable.supplierId, supplierId));
  }

  if (state) {
    conditions.push(eq(productsTable.state, state));
  }

  if (city) {
    conditions.push(eq(productsTable.city, city));
  }

  if (search) {
    conditions.push(
      or(
        ilike(productsTable.name, `%${search}%`),
        ilike(productsTable.description, `%${search}%`),
      )!,
    );
  }

  const rows = await db.select().from(productsTable).where(and(...conditions));
  res.json({ data: rows });
});

router.post("/products", authenticate, requireRole("supplier", "admin"), async (req, res): Promise<void> => {
  const parsed = CreateProductBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [product] = await db.insert(productsTable).values({
    ...parsed.data,
    supplierId: req.user!.userId,
  }).returning();

  res.status(201).json({ data: product });
});

router.patch("/products/:id", authenticate, requireRole("supplier", "admin"), async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const parsed = UpdateProductBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const conditions = [eq(productsTable.id, rawId)];
  if (req.user!.role === "supplier") {
    conditions.push(eq(productsTable.supplierId, req.user!.userId));
  }

  const [product] = await db.update(productsTable)
    .set(parsed.data)
    .where(and(...conditions))
    .returning();

  if (!product) {
    res.status(404).json({ error: "Product not found or access denied" });
    return;
  }

  res.json({ data: product });
});

router.delete("/products/:id", authenticate, requireRole("supplier", "admin"), async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

  const conditions = [eq(productsTable.id, rawId)];
  if (req.user!.role === "supplier") {
    conditions.push(eq(productsTable.supplierId, req.user!.userId));
  }

  const [product] = await db.update(productsTable)
    .set({ isActive: "false" })
    .where(and(...conditions))
    .returning();

  if (!product) {
    res.status(404).json({ error: "Product not found or access denied" });
    return;
  }

  res.sendStatus(204);
});

export default router;
