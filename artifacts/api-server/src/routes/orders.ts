import { Router, type IRouter } from "express";
import { z } from "zod";
import { eq, inArray } from "drizzle-orm";
import { db } from "@workspace/db";
import { ordersTable, orderItemsTable, productsTable, commissionsTable, agentProfilesTable } from "@workspace/db";
import { authenticate, requireRole } from "../middlewares/auth";

const router: IRouter = Router();

const OrderItemInput = z.object({
  productId: z.string().uuid(),
  quantity: z.number().int().min(1),
});

const CreateOrderBody = z.object({
  items: z.array(OrderItemInput).min(1),
  deliveryAddress: z.string().optional(),
  deliveryLat: z.string().optional(),
  deliveryLng: z.string().optional(),
  deliveryState: z.string().optional(),
  deliveryCity: z.string().optional(),
  notes: z.string().optional(),
  agentId: z.string().uuid().optional(),
});

const UpdateStatusBody = z.object({
  status: z.enum(["confirmed", "dispatched", "delivered", "cancelled"]),
  supplierId: z.string().uuid().optional(),
  agentId: z.string().uuid().optional(),
});

async function supplierOwnsOrder(supplierId: string, orderId: string): Promise<boolean> {
  const supplierProducts = await db
    .select({ id: productsTable.id })
    .from(productsTable)
    .where(eq(productsTable.supplierId, supplierId));

  if (supplierProducts.length === 0) return false;

  const productIds = supplierProducts.map(p => p.id);
  const match = await db
    .select({ orderId: orderItemsTable.orderId })
    .from(orderItemsTable)
    .where(
      eq(orderItemsTable.orderId, orderId)
    )
    .limit(1);

  if (match.length === 0) return false;

  const itemsInOrder = await db
    .select({ productId: orderItemsTable.productId })
    .from(orderItemsTable)
    .where(eq(orderItemsTable.orderId, orderId));

  return itemsInOrder.some(
    i => i.productId && productIds.includes(i.productId)
  );
}

router.post("/orders", authenticate, requireRole("customer", "agent"), async (req, res): Promise<void> => {
  const parsed = CreateOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { items, agentId, ...deliveryInfo } = parsed.data;

  const productRows = await db.select().from(productsTable).where(
    eq(productsTable.isActive, "true"),
  );
  const productMap = new Map(productRows.map(p => [p.id, p]));

  let totalAmount = 0;
  const orderItems: Array<{ productId: string; productName: string; productUnit: string; quantity: number; unitPrice: number; lineTotal: number }> = [];

  for (const item of items) {
    const product = productMap.get(item.productId);
    if (!product) {
      res.status(400).json({ error: `Product ${item.productId} not found` });
      return;
    }
    const unitPrice = parseFloat(product.basePrice);
    const lineTotal = unitPrice * item.quantity;
    totalAmount += lineTotal;
    orderItems.push({
      productId: item.productId,
      productName: product.name,
      productUnit: product.unit,
      quantity: item.quantity,
      unitPrice,
      lineTotal,
    });
  }

  const [order] = await db.insert(ordersTable).values({
    customerId: req.user!.userId,
    agentId: agentId ?? null,
    totalAmount: totalAmount.toFixed(2),
    deliveryAddress: deliveryInfo.deliveryAddress ?? null,
    deliveryLat: deliveryInfo.deliveryLat ?? null,
    deliveryLng: deliveryInfo.deliveryLng ?? null,
    deliveryState: deliveryInfo.deliveryState ?? null,
    deliveryCity: deliveryInfo.deliveryCity ?? null,
    notes: deliveryInfo.notes ?? null,
  }).returning();

  await db.insert(orderItemsTable).values(
    orderItems.map(i => ({
      orderId: order.id,
      productId: i.productId,
      productName: i.productName,
      productUnit: i.productUnit,
      quantity: i.quantity,
      unitPrice: i.unitPrice.toFixed(2),
      lineTotal: i.lineTotal.toFixed(2),
    }))
  );

  const orderWithItems = await getOrderWithItems(order.id);
  res.status(201).json({ data: orderWithItems });
});

router.get("/orders", authenticate, async (req, res): Promise<void> => {
  const { role, userId } = req.user!;

  if (role === "admin") {
    const orders = await db.select().from(ordersTable).orderBy(ordersTable.createdAt);
    res.json({ data: orders });
    return;
  }

  if (role === "supplier") {
    const supplierProducts = await db
      .select({ id: productsTable.id })
      .from(productsTable)
      .where(eq(productsTable.supplierId, userId));

    if (supplierProducts.length === 0) {
      res.json({ data: [] });
      return;
    }

    const productIds = supplierProducts.map(p => p.id);
    const relevantItems = await db
      .selectDistinct({ orderId: orderItemsTable.orderId })
      .from(orderItemsTable)
      .where(inArray(orderItemsTable.productId, productIds));

    if (relevantItems.length === 0) {
      res.json({ data: [] });
      return;
    }

    const orderIds = relevantItems.map(i => i.orderId).filter(Boolean) as string[];
    const orders = await db
      .select()
      .from(ordersTable)
      .where(inArray(ordersTable.id, orderIds))
      .orderBy(ordersTable.createdAt);

    res.json({ data: orders });
    return;
  }

  if (role === "agent") {
    const orders = await db.select().from(ordersTable)
      .where(eq(ordersTable.agentId, userId))
      .orderBy(ordersTable.createdAt);
    res.json({ data: orders });
    return;
  }

  const orders = await db.select().from(ordersTable)
    .where(eq(ordersTable.customerId, userId))
    .orderBy(ordersTable.createdAt);
  res.json({ data: orders });
});

router.get("/orders/:id", authenticate, async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const order = await getOrderWithItems(rawId);
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  const { role, userId } = req.user!;

  if (role === "admin") {
    res.json({ data: order });
    return;
  }

  if (role === "supplier") {
    const owns = await supplierOwnsOrder(userId, rawId);
    if (!owns) {
      res.status(403).json({ error: "Access denied" });
      return;
    }
    res.json({ data: order });
    return;
  }

  if (order.customerId !== userId && order.agentId !== userId) {
    res.status(403).json({ error: "Access denied" });
    return;
  }

  res.json({ data: order });
});

router.patch("/orders/:id/status", authenticate, requireRole("supplier", "agent", "admin"), async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const parsed = UpdateStatusBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [existing] = await db.select().from(ordersTable).where(eq(ordersTable.id, rawId));
  if (!existing) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  const { role, userId } = req.user!;

  if (role === "supplier") {
    const owns = await supplierOwnsOrder(userId, rawId);
    if (!owns) {
      res.status(403).json({ error: "Access denied. Order does not contain your products." });
      return;
    }
  } else if (role === "agent" && existing.agentId !== userId) {
    res.status(403).json({ error: "Access denied. You are not the assigned agent for this order." });
    return;
  }

  const updateData: Record<string, string | null> = { status: parsed.data.status };
  if (role === "admin") {
    if (parsed.data.supplierId) updateData.supplierId = parsed.data.supplierId;
    if (parsed.data.agentId) updateData.agentId = parsed.data.agentId;
  }

  const [order] = await db.update(ordersTable)
    .set(updateData)
    .where(eq(ordersTable.id, rawId))
    .returning();

  if (parsed.data.status === "dispatched" && order.agentId) {
    const [agentProfile] = await db.select()
      .from(agentProfilesTable)
      .where(eq(agentProfilesTable.userId, order.agentId));

    if (agentProfile) {
      const existingCommission = await db.select({ id: commissionsTable.id })
        .from(commissionsTable)
        .where(eq(commissionsTable.orderId, order.id));

      if (existingCommission.length === 0) {
        const rate = parseFloat(agentProfile.commissionRate);
        const orderTotal = parseFloat(order.totalAmount);
        const commissionAmount = (orderTotal * rate) / 100;

        await db.insert(commissionsTable).values({
          agentId: order.agentId,
          orderId: order.id,
          orderTotal: order.totalAmount,
          rate: agentProfile.commissionRate,
          amount: commissionAmount.toFixed(2),
        });
      }
    }
  }

  res.json({ data: order });
});

async function getOrderWithItems(orderId: string) {
  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, orderId));
  if (!order) return null;
  const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, orderId));
  return { ...order, items };
}

export default router;
