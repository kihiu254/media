import { Router } from "express";
import { db } from "@workspace/db";
import { commentsTable, usersTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import {
  CreateCommentBody,
  DeleteCommentParams,
  ListCommentsQueryParams,
} from "@workspace/api-zod";

const router = Router();

// GET /comments?articleId=...
router.get("/comments", async (req, res) => {
  const parsed = ListCommentsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query params" });
    return;
  }
  const { articleId } = parsed.data;
  const comments = await db
    .select()
    .from(commentsTable)
    .where(eq(commentsTable.articleId, articleId))
    .orderBy(desc(commentsTable.createdAt));

  const enriched = await Promise.all(
    comments.map(async (c) => {
      const [user] = await db
        .select({ name: usersTable.name, avatar: usersTable.avatar })
        .from(usersTable)
        .where(eq(usersTable.id, c.userId))
        .limit(1);
      return {
        ...c,
        userName: user?.name ?? "Anonymous",
        userAvatar: user?.avatar ?? null,
        parentId: c.parentId ?? null,
        createdAt: c.createdAt.toISOString(),
      };
    })
  );
  res.json(enriched);
});

// POST /comments
router.post("/comments", async (req, res) => {
  const parsed = CreateCommentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid body" });
    return;
  }
  const [comment] = await db
    .insert(commentsTable)
    .values({
      articleId: parsed.data.articleId,
      userId: parsed.data.userId,
      content: parsed.data.content,
      parentId: parsed.data.parentId ?? null,
    })
    .returning();
  const [user] = await db
    .select({ name: usersTable.name, avatar: usersTable.avatar })
    .from(usersTable)
    .where(eq(usersTable.id, comment.userId))
    .limit(1);
  res.status(201).json({
    ...comment,
    userName: user?.name ?? "Anonymous",
    userAvatar: user?.avatar ?? null,
    parentId: comment.parentId ?? null,
    createdAt: comment.createdAt.toISOString(),
  });
});

// DELETE /comments/:id
router.delete("/comments/:id", async (req, res) => {
  const parsed = DeleteCommentParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  await db.delete(commentsTable).where(eq(commentsTable.id, parsed.data.id));
  res.status(204).send();
});

export default router;
