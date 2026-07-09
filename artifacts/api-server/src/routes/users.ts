import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable, articlesTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import {
  CreateUserBody,
  UpdateUserBody,
  GetUserParams,
  UpdateUserParams,
  ListUsersQueryParams,
} from "@workspace/api-zod";

const router = Router();

async function enrichUser(user: typeof usersTable.$inferSelect) {
  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(articlesTable)
    .where(eq(articlesTable.authorId, user.id));
  return {
    ...user,
    avatar: user.avatar ?? null,
    bio: user.bio ?? null,
    articleCount: count ?? 0,
    createdAt: user.createdAt.toISOString(),
  };
}

// GET /users
router.get("/users", async (req, res) => {
  const parsed = ListUsersQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query params" });
    return;
  }
  const { role, limit = 50, offset = 0 } = parsed.data;
  let users;
  if (role) {
    users = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.role, role))
      .limit(limit)
      .offset(offset);
  } else {
    users = await db.select().from(usersTable).limit(limit).offset(offset);
  }
  const enriched = await Promise.all(users.map(enrichUser));
  res.json(enriched);
});

// POST /users (upsert by email)
router.post("/users", async (req, res) => {
  const parsed = CreateUserBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid body" });
    return;
  }
  // upsert by email
  const [existing] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, parsed.data.email))
    .limit(1);
  if (existing) {
    const enriched = await enrichUser(existing);
    res.status(201).json(enriched);
    return;
  }
  const [user] = await db
    .insert(usersTable)
    .values({
      name: parsed.data.name,
      email: parsed.data.email,
      role: parsed.data.role ?? "reader",
      avatar: parsed.data.avatar ?? null,
      bio: parsed.data.bio ?? null,
    })
    .returning();
  const enriched = await enrichUser(user);
  res.status(201).json(enriched);
});

// GET /users/:id
router.get("/users/:id", async (req, res) => {
  const parsed = GetUserParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, parsed.data.id))
    .limit(1);
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  const enriched = await enrichUser(user);
  res.json(enriched);
});

// PATCH /users/:id
router.patch("/users/:id", async (req, res) => {
  const paramsParsed = UpdateUserParams.safeParse({ id: Number(req.params.id) });
  const bodyParsed = UpdateUserBody.safeParse(req.body);
  if (!paramsParsed.success || !bodyParsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  const updates: Record<string, unknown> = {};
  const body = bodyParsed.data;
  if (body.name !== undefined) updates.name = body.name;
  if (body.role !== undefined) updates.role = body.role;
  if (body.avatar !== undefined) updates.avatar = body.avatar;
  if (body.bio !== undefined) updates.bio = body.bio;
  if (body.isVerified !== undefined) updates.isVerified = body.isVerified;

  const [updated] = await db
    .update(usersTable)
    .set(updates)
    .where(eq(usersTable.id, paramsParsed.data.id))
    .returning();
  if (!updated) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  const enriched = await enrichUser(updated);
  res.json(enriched);
});

export default router;
