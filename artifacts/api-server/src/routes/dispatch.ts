import { Router, type IRouter } from "express";
import { z } from "zod";
import { eq, gt } from "drizzle-orm";
import { db } from "@workspace/db";
import { ordersTable, orderItemsTable, inventoryTable, usersTable, agentProfilesTable, dispatchesTable } from "@workspace/db";
import { authenticate, requireRole } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/dispatch", authenticate, requireRole("admin", "agent"), async (req, res): Promise<void> => {
  const { role, userId } = req.user!;
  const rows = role === "admin"
    ? await db.select().from(dispatchesTable).orderBy(dispatchesTable.createdAt)
    : await db.select().from(dispatchesTable).where(eq(dispatchesTable.agentId, userId)).orderBy(dispatchesTable.createdAt);
  res.json({ data: rows });
});

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const NearestQuery = z.object({
  orderId: z.string().uuid(),
});

router.get("/dispatch/nearest", authenticate, async (req, res): Promise<void> => {
  const parsed = NearestQuery.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "orderId (UUID) is required" });
    return;
  }

  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, parsed.data.orderId));
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  const deliveryLat = order.deliveryLat ? parseFloat(order.deliveryLat) : null;
  const deliveryLng = order.deliveryLng ? parseFloat(order.deliveryLng) : null;

  const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));

  const requiredQty = new Map<string, number>();
  for (const item of items) {
    if (item.productId) {
      requiredQty.set(item.productId, (requiredQty.get(item.productId) ?? 0) + item.quantity);
    }
  }

  const supplierInventory = await db
    .select({
      supplierId: inventoryTable.supplierId,
      productId: inventoryTable.productId,
      quantityAvailable: inventoryTable.quantityAvailable,
      lat: inventoryTable.lat,
      lng: inventoryTable.lng,
      locationLabel: inventoryTable.locationLabel,
      supplierName: usersTable.fullName,
    })
    .from(inventoryTable)
    .innerJoin(usersTable, eq(inventoryTable.supplierId, usersTable.id))
    .where(gt(inventoryTable.quantityAvailable, 0));

  type SupplierEntry = {
    supplierId: string;
    lat: number | null;
    lng: number | null;
    locationLabel: string | null;
    supplierName: string;
    productStock: Map<string, number>;
  };
  const supplierMap = new Map<string, SupplierEntry>();

  for (const row of supplierInventory) {
    if (!supplierMap.has(row.supplierId)) {
      supplierMap.set(row.supplierId, {
        supplierId: row.supplierId,
        lat: row.lat ? parseFloat(row.lat) : null,
        lng: row.lng ? parseFloat(row.lng) : null,
        locationLabel: row.locationLabel,
        supplierName: row.supplierName,
        productStock: new Map(),
      });
    }
    if (row.productId) {
      const current = supplierMap.get(row.supplierId)!.productStock.get(row.productId) ?? 0;
      supplierMap.get(row.supplierId)!.productStock.set(row.productId, current + row.quantityAvailable);
    }
  }

  const eligibleSuppliers = Array.from(supplierMap.values()).filter(s => {
    for (const [pid, needed] of requiredQty.entries()) {
      const available = s.productStock.get(pid) ?? 0;
      if (available < needed) return false;
    }
    return true;
  });

  let nearestSupplier = null;
  let minSupplierDist = Infinity;

  for (const s of eligibleSuppliers) {
    let dist: number;
    if (deliveryLat !== null && deliveryLng !== null && s.lat !== null && s.lng !== null) {
      dist = haversineKm(deliveryLat, deliveryLng, s.lat, s.lng);
    } else {
      dist = 0;
    }
    if (dist < minSupplierDist) {
      minSupplierDist = dist;
      nearestSupplier = { ...s, productStock: undefined, distanceKm: parseFloat(dist.toFixed(2)) };
    }
  }

  const agents = await db
    .select({
      userId: agentProfilesTable.userId,
      agentName: usersTable.fullName,
      lat: agentProfilesTable.lat,
      lng: agentProfilesTable.lng,
      zone: agentProfilesTable.zone,
      locationLabel: agentProfilesTable.locationLabel,
    })
    .from(agentProfilesTable)
    .innerJoin(usersTable, eq(agentProfilesTable.userId, usersTable.id));

  const deliveryZone = order.deliveryState ?? order.deliveryCity ?? null;

  function pickNearestAgent(candidates: typeof agents) {
    let nearest = null;
    let minDist = Infinity;
    for (const a of candidates) {
      let dist: number;
      if (deliveryLat !== null && deliveryLng !== null && a.lat !== null && a.lng !== null) {
        dist = haversineKm(deliveryLat, deliveryLng, parseFloat(a.lat), parseFloat(a.lng));
      } else {
        dist = 0;
      }
      if (dist < minDist) {
        minDist = dist;
        nearest = { ...a, distanceKm: parseFloat(dist.toFixed(2)) };
      }
    }
    return nearest;
  }

  const zoneAgents = deliveryZone
    ? agents.filter(a => a.zone && a.zone.toLowerCase() === deliveryZone.toLowerCase())
    : [];

  const nearestAgent = zoneAgents.length > 0
    ? pickNearestAgent(zoneAgents)
    : pickNearestAgent(agents);

  if (nearestSupplier && nearestSupplier.supplierId) {
    const existing = await db.select({ id: dispatchesTable.id }).from(dispatchesTable).where(eq(dispatchesTable.orderId, order.id));
    const dispatchData = {
      orderId: order.id,
      supplierId: nearestSupplier.supplierId,
      agentId: nearestAgent?.userId ?? null,
      supplierDistanceKm: nearestSupplier.distanceKm.toFixed(2),
      agentDistanceKm: nearestAgent ? nearestAgent.distanceKm.toFixed(2) : null,
      routingNotes: `Auto-routed: nearest stocked supplier ${nearestSupplier.locationLabel ?? ""}, nearest agent ${nearestAgent?.zone ?? ""}`.trim(),
    };

    if (existing.length === 0) {
      await db.insert(dispatchesTable).values(dispatchData);
    }
  }

  res.json({
    data: {
      order: { id: order.id, status: order.status, totalAmount: order.totalAmount },
      nearestSupplier: nearestSupplier
        ? { supplierId: nearestSupplier.supplierId, name: nearestSupplier.supplierName, location: nearestSupplier.locationLabel, distanceKm: nearestSupplier.distanceKm }
        : null,
      nearestAgent: nearestAgent
        ? { agentId: nearestAgent.userId, name: nearestAgent.agentName, zone: nearestAgent.zone, location: nearestAgent.locationLabel, distanceKm: nearestAgent.distanceKm }
        : null,
      eligibleSuppliersCount: eligibleSuppliers.length,
    },
  });
});

export default router;
