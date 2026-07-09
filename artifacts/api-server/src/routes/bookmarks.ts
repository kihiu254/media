import { Router } from "express";
import { db } from "@workspace/db";
import { bookmarksTable, articlesTable, categoriesTable, usersTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import {
  CreateBookmarkBody,
  DeleteBookmarkParams,
  ListBookmarksQueryParams,
} from "@workspace/api-zod";

const router = Router();

async function enrichArticle(article: typeof articlesTable.$inferSelect) {
  const [category] = await db
    .select({ name: categoriesTable.name })
    .from(categoriesTable)
    .where(eq(categoriesTable.id, article.categoryId))
    .limit(1);
  const [author] = await db
    .select({ name: usersTable.name, avatar: usersTable.avatar })
    .from(usersTable)
    .where(eq(usersTable.id, article.authorId))
    .limit(1);
  return {
    ...article,
    categoryName: category?.name ?? "Unknown",
    authorName: author?.name ?? "Unknown",
    authorAvatar: author?.avatar ?? null,
    publishedAt: article.publishedAt ? article.publishedAt.toISOString() : null,
    createdAt: article.createdAt.toISOString(),
  };
}

// GET /bookmarks?userId=...
router.get("/bookmarks", async (req, res) => {
  const parsed = ListBookmarksQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query params" });
    return;
  }
  const bookmarks = await db
    .select()
    .from(bookmarksTable)
    .where(eq(bookmarksTable.userId, parsed.data.userId))
    .orderBy(desc(bookmarksTable.createdAt));

  const enriched = await Promise.all(
    bookmarks.map(async (b) => {
      const [article] = await db
        .select()
        .from(articlesTable)
        .where(eq(articlesTable.id, b.articleId))
        .limit(1);
      return {
        ...b,
        article: article ? await enrichArticle(article) : null,
        createdAt: b.createdAt.toISOString(),
      };
    })
  );
  res.json(enriched);
});

// POST /bookmarks
router.post("/bookmarks", async (req, res) => {
  const parsed = CreateBookmarkBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid body" });
    return;
  }
  // check if already exists
  const [existing] = await db
    .select()
    .from(bookmarksTable)
    .where(
      and(
        eq(bookmarksTable.userId, parsed.data.userId),
        eq(bookmarksTable.articleId, parsed.data.articleId)
      )
    )
    .limit(1);
  if (existing) {
    const [article] = await db
      .select()
      .from(articlesTable)
      .where(eq(articlesTable.id, existing.articleId))
      .limit(1);
    res.status(201).json({
      ...existing,
      article: article ? await enrichArticle(article) : null,
      createdAt: existing.createdAt.toISOString(),
    });
    return;
  }
  const [bookmark] = await db
    .insert(bookmarksTable)
    .values(parsed.data)
    .returning();
  const [article] = await db
    .select()
    .from(articlesTable)
    .where(eq(articlesTable.id, bookmark.articleId))
    .limit(1);
  res.status(201).json({
    ...bookmark,
    article: article ? await enrichArticle(article) : null,
    createdAt: bookmark.createdAt.toISOString(),
  });
});

// DELETE /bookmarks/:id
router.delete("/bookmarks/:id", async (req, res) => {
  const parsed = DeleteBookmarkParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  await db.delete(bookmarksTable).where(eq(bookmarksTable.id, parsed.data.id));
  res.status(204).send();
});

export default router;
