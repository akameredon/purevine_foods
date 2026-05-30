import { Router, type IRouter } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@workspace/db";
import {
  usersTable,
  supplierProfilesTable,
  agentProfilesTable,
  aggregatorProfilesTable,
} from "@workspace/db";
import { signToken } from "../lib/jwt";
import { authenticate } from "../middlewares/auth";

const router: IRouter = Router();

const RegisterBody = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  fullName: z.string().min(2),
  phone: z.string().optional(),
  role: z.enum(["customer", "agent", "supplier", "aggregator"]).default("customer"),
  state: z.string().optional(),
  city: z.string().optional(),
});

const LoginBody = z.object({
  email: z.string().email(),
  password: z.string(),
});

router.post("/auth/register", async (req, res): Promise<void> => {
  const parsed = RegisterBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { email, password, fullName, phone, role, state, city } = parsed.data;

  const existing = await db.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.email, email));
  if (existing.length > 0) {
    res.status(409).json({ error: "Email already registered" });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const [user] = await db.insert(usersTable).values({
    email,
    passwordHash,
    fullName,
    phone: phone ?? null,
    role,
    state: state ?? null,
    city: city ?? null,
  }).returning();

  if (role === "supplier") {
    await db.insert(supplierProfilesTable).values({ userId: user.id, businessName: fullName });
  } else if (role === "agent") {
    await db.insert(agentProfilesTable).values({ userId: user.id });
  } else if (role === "aggregator") {
    await db.insert(aggregatorProfilesTable).values({ userId: user.id });
  }

  const token = signToken({ userId: user.id, email: user.email, role: user.role, fullName: user.fullName });

  res.status(201).json({
    data: {
      token,
      user: { id: user.id, email: user.email, fullName: user.fullName, role: user.role },
    },
  });
});

router.post("/auth/login", async (req, res): Promise<void> => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { email, password } = parsed.data;

  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (!user) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  const token = signToken({ userId: user.id, email: user.email, role: user.role, fullName: user.fullName });

  res.json({
    data: {
      token,
      user: { id: user.id, email: user.email, fullName: user.fullName, role: user.role },
    },
  });
});

router.get("/auth/me", authenticate, async (req, res): Promise<void> => {
  const [user] = await db.select({
    id: usersTable.id,
    email: usersTable.email,
    fullName: usersTable.fullName,
    phone: usersTable.phone,
    role: usersTable.role,
    state: usersTable.state,
    city: usersTable.city,
    address: usersTable.address,
    isActive: usersTable.isActive,
    createdAt: usersTable.createdAt,
  }).from(usersTable).where(eq(usersTable.id, req.user!.userId));

  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  res.json({ data: user });
});

export default router;
