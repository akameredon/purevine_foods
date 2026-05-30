import { Router, type IRouter } from "express";
import { z } from "zod";
import { eq, sql } from "drizzle-orm";
import { db } from "@workspace/db";
import {
  usersTable,
  agentProfilesTable,
  supplierProfilesTable,
  aggregatorProfilesTable,
} from "@workspace/db";
import { authenticate, requireRole } from "../middlewares/auth";

const router: IRouter = Router();

const RecruitBody = z.object({
  targetEmail: z.string().email(),
  targetRole: z.enum(["agent", "supplier"]),
});

router.get("/agents", authenticate, requireRole("aggregator", "admin"), async (req, res): Promise<void> => {
  const rows = await db
    .select({
      userId: agentProfilesTable.userId,
      fullName: usersTable.fullName,
      email: usersTable.email,
      phone: usersTable.phone,
      zone: agentProfilesTable.zone,
      locationLabel: agentProfilesTable.locationLabel,
      totalEarnings: agentProfilesTable.totalEarnings,
      commissionRate: agentProfilesTable.commissionRate,
      aggregatorId: agentProfilesTable.aggregatorId,
      createdAt: agentProfilesTable.createdAt,
    })
    .from(agentProfilesTable)
    .innerJoin(usersTable, eq(agentProfilesTable.userId, usersTable.id));

  if (req.user!.role === "aggregator") {
    const filtered = rows.filter(r => r.aggregatorId === req.user!.userId);
    res.json({ data: filtered });
    return;
  }

  res.json({ data: rows });
});

router.post("/agents/recruit", authenticate, requireRole("aggregator", "admin"), async (req, res): Promise<void> => {
  const parsed = RecruitBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [target] = await db.select().from(usersTable).where(eq(usersTable.email, parsed.data.targetEmail));
  if (!target) {
    res.status(404).json({ error: "User not found with that email" });
    return;
  }

  if (target.role !== parsed.data.targetRole) {
    res.status(400).json({ error: `User is registered as ${target.role}, not ${parsed.data.targetRole}` });
    return;
  }

  const aggregatorId = req.user!.userId;

  if (parsed.data.targetRole === "agent") {
    const [profile] = await db.select().from(agentProfilesTable).where(eq(agentProfilesTable.userId, target.id));
    if (!profile) {
      res.status(400).json({ error: "Agent profile not found" });
      return;
    }
    if (profile.aggregatorId) {
      res.status(409).json({ error: "Agent already recruited by another aggregator" });
      return;
    }
    await db.update(agentProfilesTable).set({ aggregatorId }).where(eq(agentProfilesTable.userId, target.id));
  } else {
    const [profile] = await db.select().from(supplierProfilesTable).where(eq(supplierProfilesTable.userId, target.id));
    if (!profile) {
      res.status(400).json({ error: "Supplier profile not found" });
      return;
    }
    if (profile.aggregatorId) {
      res.status(409).json({ error: "Supplier already recruited by another aggregator" });
      return;
    }
    await db.update(supplierProfilesTable).set({ aggregatorId }).where(eq(supplierProfilesTable.userId, target.id));
  }

  await db.update(aggregatorProfilesTable)
    .set({ totalRecruited: sql`(CAST(${aggregatorProfilesTable.totalRecruited} AS INTEGER) + 1)::text` })
    .where(eq(aggregatorProfilesTable.userId, aggregatorId));

  res.json({ data: { success: true, message: `${parsed.data.targetRole} recruited successfully` } });
});

router.get("/suppliers", authenticate, requireRole("aggregator", "admin"), async (req, res): Promise<void> => {
  const rows = await db
    .select({
      userId: supplierProfilesTable.userId,
      fullName: usersTable.fullName,
      email: usersTable.email,
      phone: usersTable.phone,
      businessName: supplierProfilesTable.businessName,
      locationLabel: supplierProfilesTable.locationLabel,
      lat: supplierProfilesTable.lat,
      lng: supplierProfilesTable.lng,
      verifiedAt: supplierProfilesTable.verifiedAt,
      aggregatorId: supplierProfilesTable.aggregatorId,
      createdAt: supplierProfilesTable.createdAt,
    })
    .from(supplierProfilesTable)
    .innerJoin(usersTable, eq(supplierProfilesTable.userId, usersTable.id));

  if (req.user!.role === "aggregator") {
    const filtered = rows.filter(r => r.aggregatorId === req.user!.userId);
    res.json({ data: filtered });
    return;
  }

  res.json({ data: rows });
});

export default router;
