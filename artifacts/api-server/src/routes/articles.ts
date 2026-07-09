import { Router } from "express";
import { db } from "@workspace/db";
import { articlesTable, categoriesTable, usersTable } from "@workspace/db";
import { eq, desc, ilike, and, or, sql } from "drizzle-orm";
import {
  ListArticlesQueryParams,
  CreateArticleBody,
  UpdateArticleBody,
  GetArticleParams,
  UpdateArticleParams,
  DeleteArticleParams,
  GetRelatedArticlesParams,
  GetTrendingArticlesQueryParams,
} from "@workspace/api-zod";

const router = Router();

function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 100) + "-" + Date.now();
}

function calcReadingTime(content: string): number {
  const words = content.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
}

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

// GET /articles
router.get("/articles", async (req, res) => {
  const parsed = ListArticlesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query params" });
    return;
  }
  const { category, status, search, limit = 20, offset = 0 } = parsed.data;

  const conditions = [];
  if (status) {
    conditions.push(eq(articlesTable.status, status));
  } else {
    conditions.push(eq(articlesTable.status, "published"));
  }

  if (search) {
    conditions.push(
      or(
        ilike(articlesTable.title, `%${search}%`),
        ilike(articlesTable.summary, `%${search}%`)
      )
    );
  }

  let query = db
    .select()
    .from(articlesTable)
    .where(and(...conditions))
    .orderBy(desc(articlesTable.publishedAt))
    .limit(limit)
    .offset(offset);

  let articles = await query;

  if (category) {
    const [cat] = await db
      .select({ id: categoriesTable.id })
      .from(categoriesTable)
      .where(eq(categoriesTable.slug, category))
      .limit(1);
    if (cat) {
      const categoryConditions = [...conditions, eq(articlesTable.categoryId, cat.id)];
      articles = await db
        .select()
        .from(articlesTable)
        .where(and(...categoryConditions))
        .orderBy(desc(articlesTable.publishedAt))
        .limit(limit)
        .offset(offset);
    }
  }

  const enriched = await Promise.all(articles.map(enrichArticle));

  const countResult = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(articlesTable)
    .where(and(...conditions));

  res.json({ articles: enriched, total: countResult[0]?.count ?? 0 });
});

// GET /articles/breaking
router.get("/articles/breaking", async (req, res) => {
  const articles = await db
    .select()
    .from(articlesTable)
    .where(and(eq(articlesTable.isBreaking, true), eq(articlesTable.status, "published")))
    .orderBy(desc(articlesTable.publishedAt))
    .limit(5);
  const enriched = await Promise.all(articles.map(enrichArticle));
  res.json(enriched);
});

// GET /articles/trending
router.get("/articles/trending", async (req, res) => {
  const parsed = GetTrendingArticlesQueryParams.safeParse(req.query);
  const limit = parsed.success ? (parsed.data.limit ?? 10) : 10;
  const articles = await db
    .select()
    .from(articlesTable)
    .where(eq(articlesTable.status, "published"))
    .orderBy(desc(articlesTable.views))
    .limit(limit);
  const enriched = await Promise.all(articles.map(enrichArticle));
  res.json(enriched);
});

// GET /articles/:id
router.get("/articles/:id", async (req, res) => {
  const parsed = GetArticleParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [article] = await db
    .select()
    .from(articlesTable)
    .where(eq(articlesTable.id, parsed.data.id))
    .limit(1);
  if (!article) {
    res.status(404).json({ error: "Article not found" });
    return;
  }
  // increment views
  await db
    .update(articlesTable)
    .set({ views: article.views + 1 })
    .where(eq(articlesTable.id, article.id));
  const enriched = await enrichArticle({ ...article, views: article.views + 1 });
  res.json(enriched);
});

// GET /articles/:id/related
router.get("/articles/:id/related", async (req, res) => {
  const parsed = GetRelatedArticlesParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [article] = await db
    .select()
    .from(articlesTable)
    .where(eq(articlesTable.id, parsed.data.id))
    .limit(1);
  if (!article) {
    res.json([]);
    return;
  }
  const related = await db
    .select()
    .from(articlesTable)
    .where(
      and(
        eq(articlesTable.categoryId, article.categoryId),
        eq(articlesTable.status, "published"),
        sql`${articlesTable.id} != ${article.id}`
      )
    )
    .orderBy(desc(articlesTable.publishedAt))
    .limit(4);
  const enriched = await Promise.all(related.map(enrichArticle));
  res.json(enriched);
});

// POST /articles
router.post("/articles", async (req, res) => {
  const parsed = CreateArticleBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid body", details: parsed.error.issues });
    return;
  }
  const { title, summary, content, categoryId, authorId, imageUrl, tags, status, isBreaking } = parsed.data;
  const [article] = await db
    .insert(articlesTable)
    .values({
      title,
      slug: slugify(title),
      summary,
      content,
      categoryId,
      authorId,
      imageUrl: imageUrl ?? null,
      tags: tags ?? [],
      status: status ?? "draft",
      isBreaking: isBreaking ?? false,
      readingTime: calcReadingTime(content),
      publishedAt: status === "published" ? new Date() : null,
    })
    .returning();
  const enriched = await enrichArticle(article);
  res.status(201).json(enriched);
});

// PATCH /articles/:id
router.patch("/articles/:id", async (req, res) => {
  const paramsParsed = UpdateArticleParams.safeParse({ id: Number(req.params.id) });
  const bodyParsed = UpdateArticleBody.safeParse(req.body);
  if (!paramsParsed.success || !bodyParsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  const updates: Record<string, unknown> = {};
  const body = bodyParsed.data;
  if (body.title !== undefined) {
    updates.title = body.title;
    updates.slug = slugify(body.title);
  }
  if (body.summary !== undefined) updates.summary = body.summary;
  if (body.content !== undefined) {
    updates.content = body.content;
    updates.readingTime = calcReadingTime(body.content);
  }
  if (body.categoryId !== undefined) updates.categoryId = body.categoryId;
  if (body.imageUrl !== undefined) updates.imageUrl = body.imageUrl;
  if (body.tags !== undefined) updates.tags = body.tags;
  if (body.status !== undefined) {
    updates.status = body.status;
    if (body.status === "published") updates.publishedAt = new Date();
  }
  if (body.isBreaking !== undefined) updates.isBreaking = body.isBreaking;

  const [updated] = await db
    .update(articlesTable)
    .set(updates)
    .where(eq(articlesTable.id, paramsParsed.data.id))
    .returning();
  if (!updated) {
    res.status(404).json({ error: "Article not found" });
    return;
  }
  const enriched = await enrichArticle(updated);
  res.json(enriched);
});

// DELETE /articles/:id
router.delete("/articles/:id", async (req, res) => {
  const parsed = DeleteArticleParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  await db.delete(articlesTable).where(eq(articlesTable.id, parsed.data.id));
  res.status(204).send();
});

export default router;
