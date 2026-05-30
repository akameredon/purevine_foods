import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db } from "@workspace/db";
import { commissionsTable, usersTable, ordersTable } from "@workspace/db";
import { authenticate, requireRole } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/commissions", authenticate, requireRole("agent", "admin"), async (req, res): Promise<void> => {
  const isAdmin = req.user!.role === "admin";

  const rows = await db
    .select({
      id: commissionsTable.id,
      agentId: commissionsTable.agentId,
      agentName: usersTable.fullName,
      orderId: commissionsTable.orderId,
      orderTotal: commissionsTable.orderTotal,
      rate: commissionsTable.rate,
      amount: commissionsTable.amount,
      status: commissionsTable.status,
      paidAt: commissionsTable.paidAt,
      createdAt: commissionsTable.createdAt,
    })
    .from(commissionsTable)
    .innerJoin(usersTable, eq(commissionsTable.agentId, usersTable.id))
    .where(isAdmin ? undefined : eq(commissionsTable.agentId, req.user!.userId));

  const totalPending = rows
    .filter(r => r.status === "pending")
    .reduce((s, r) => s + parseFloat(r.amount), 0);
  const totalPaid = rows
    .filter(r => r.status === "paid")
    .reduce((s, r) => s + parseFloat(r.amount), 0);

  res.json({ data: { commissions: rows, summary: { totalPending: totalPending.toFixed(2), totalPaid: totalPaid.toFixed(2) } } });
});

export default router;
