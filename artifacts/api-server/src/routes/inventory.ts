import { Router, type IRouter } from "express";
import { z } from "zod";
import { eq, and } from "drizzle-orm";
import { db } from "@workspace/db";
import { inventoryTable, productsTable } from "@workspace/db";
import { authenticate, requireRole } from "../middlewares/auth";

const router: IRouter = Router();

const UpsertInventoryBody = z.object({
  productId: z.string().uuid(),
  quantityAvailable: z.number().int().min(0),
  priceOverride: z.string().regex(/^\d+(\.\d{1,2})?$/).optional(),
  lat: z.string().optional(),
  lng: z.string().optional(),
  locationLabel: z.string().optional(),
});

router.get("/inventory", authenticate, requireRole("supplier", "admin"), async (req, res): Promise<void> => {
  const supplierId = req.user!.role === "admin"
    ? (req.query.supplierId as string | undefined) ?? req.user!.userId
    : req.user!.userId;

  const rows = await db
    .select({
      id: inventoryTable.id,
      productId: inventoryTable.productId,
      productName: productsTable.name,
      productUnit: productsTable.unit,
      quantityAvailable: inventoryTable.quantityAvailable,
      priceOverride: inventoryTable.priceOverride,
      lat: inventoryTable.lat,
      lng: inventoryTable.lng,
      locationLabel: inventoryTable.locationLabel,
      updatedAt: inventoryTable.updatedAt,
    })
    .from(inventoryTable)
    .innerJoin(productsTable, eq(inventoryTable.productId, productsTable.id))
    .where(eq(inventoryTable.supplierId, supplierId));

  res.json({ data: rows });
});

router.post("/inventory", authenticate, requireRole("supplier", "admin"), async (req, res): Promise<void> => {
  const parsed = UpsertInventoryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const supplierId = req.user!.userId;
  const { role } = req.user!;

  if (role === "supplier") {
    const [product] = await db
      .select({ id: productsTable.id, supplierId: productsTable.supplierId })
      .from(productsTable)
      .where(eq(productsTable.id, parsed.data.productId));

    if (!product) {
      res.status(404).json({ error: "Product not found" });
      return;
    }
    if (product.supplierId !== supplierId) {
      res.status(403).json({ error: "Access denied. You can only manage inventory for your own products." });
      return;
    }
  }

  const existing = await db.select({ id: inventoryTable.id })
    .from(inventoryTable)
    .where(and(eq(inventoryTable.supplierId, supplierId), eq(inventoryTable.productId, parsed.data.productId)));

  let row;
  if (existing.length > 0) {
    [row] = await db.update(inventoryTable)
      .set({
        quantityAvailable: parsed.data.quantityAvailable,
        priceOverride: parsed.data.priceOverride ?? null,
        lat: parsed.data.lat ?? null,
        lng: parsed.data.lng ?? null,
        locationLabel: parsed.data.locationLabel ?? null,
      })
      .where(and(eq(inventoryTable.supplierId, supplierId), eq(inventoryTable.productId, parsed.data.productId)))
      .returning();
  } else {
    [row] = await db.insert(inventoryTable).values({
      supplierId,
      ...parsed.data,
    }).returning();
  }

  res.status(201).json({ data: row });
});

export default router;
