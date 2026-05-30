import { Router, type IRouter } from "express";
import { eq, count, sum } from "drizzle-orm";
import { db } from "@workspace/db";
import {
  usersTable,
  ordersTable,
  productsTable,
  commissionsTable,
  agentProfilesTable,
  supplierProfilesTable,
  dispatchesTable,
} from "@workspace/db";
import { authenticate, requireRole } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/admin/stats", authenticate, requireRole("admin"), async (req, res): Promise<void> => {
  const [userCounts] = await db
    .select({ total: count() })
    .from(usersTable);

  const roleCounts = await db
    .select({ role: usersTable.role, count: count() })
    .from(usersTable)
    .groupBy(usersTable.role);

  const [orderCounts] = await db
    .select({ total: count() })
    .from(ordersTable);

  const orderStatusBreakdown = await db
    .select({ status: ordersTable.status, count: count() })
    .from(ordersTable)
    .groupBy(ordersTable.status);

  const [revenueResult] = await db
    .select({ totalRevenue: sum(ordersTable.totalAmount) })
    .from(ordersTable)
    .where(eq(ordersTable.paymentStatus, "paid"));

  const [productCount] = await db
    .select({ total: count() })
    .from(productsTable)
    .where(eq(productsTable.isActive, "true"));

  const [agentCount] = await db
    .select({ total: count() })
    .from(agentProfilesTable);

  const [supplierCount] = await db
    .select({ total: count() })
    .from(supplierProfilesTable);

  const [commissionPending] = await db
    .select({ total: sum(commissionsTable.amount) })
    .from(commissionsTable)
    .where(eq(commissionsTable.status, "pending"));

  const [commissionPaid] = await db
    .select({ total: sum(commissionsTable.amount) })
    .from(commissionsTable)
    .where(eq(commissionsTable.status, "paid"));

  const [dispatchCount] = await db
    .select({ total: count() })
    .from(dispatchesTable);

  const recentOrders = await db
    .select()
    .from(ordersTable)
    .orderBy(ordersTable.createdAt)
    .limit(10);

  res.json({
    data: {
      users: {
        total: userCounts.total,
        byRole: Object.fromEntries(roleCounts.map(r => [r.role, r.count])),
      },
      orders: {
        total: orderCounts.total,
        byStatus: Object.fromEntries(orderStatusBreakdown.map(o => [o.status, o.count])),
        recentOrders,
      },
      revenue: {
        total: revenueResult.totalRevenue ?? "0",
      },
      products: { total: productCount.total },
      agents: { total: agentCount.total },
      suppliers: { total: supplierCount.total },
      commissions: {
        pending: commissionPending.total ?? "0",
        paid: commissionPaid.total ?? "0",
      },
      dispatches: { total: dispatchCount.total },
    },
  });
});

router.get("/admin/users", authenticate, requireRole("admin"), async (req, res): Promise<void> => {
  const { role } = req.query as Record<string, string>;

  const rows = role
    ? await db.select({ id: usersTable.id, email: usersTable.email, fullName: usersTable.fullName, role: usersTable.role, phone: usersTable.phone, state: usersTable.state, city: usersTable.city, isActive: usersTable.isActive, createdAt: usersTable.createdAt }).from(usersTable).where(eq(usersTable.role, role as never))
    : await db.select({ id: usersTable.id, email: usersTable.email, fullName: usersTable.fullName, role: usersTable.role, phone: usersTable.phone, state: usersTable.state, city: usersTable.city, isActive: usersTable.isActive, createdAt: usersTable.createdAt }).from(usersTable);

  res.json({ data: { users: rows, total: rows.length } });
});

router.get("/admin/dispatches", authenticate, requireRole("admin"), async (req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(dispatchesTable)
    .orderBy(dispatchesTable.createdAt);

  res.json({ data: rows });
});

export default router;
