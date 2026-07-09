import { Router } from "express";
import { db } from "@workspace/db";
import { articlesTable, usersTable, commentsTable, categoriesTable } from "@workspace/db";
import { eq, sql, desc, and } from "drizzle-orm";
import { ListAdminArticlesQueryParams } from "@workspace/api-zod";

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

// GET /admin/stats
router.get("/admin/stats", async (req, res) => {
  const [totalArticles] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(articlesTable);
  const [publishedArticles] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(articlesTable)
    .where(eq(articlesTable.status, "published"));
  const [draftArticles] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(articlesTable)
    .where(eq(articlesTable.status, "draft"));
  const [totalUsers] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(usersTable);
  const [totalComments] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(commentsTable);
  const [totalViews] = await db
    .select({ total: sql<number>`coalesce(sum(views), 0)::int` })
    .from(articlesTable);

  const categories = await db.select().from(categoriesTable);
  const articlesByCategory = await Promise.all(
    categories.map(async (cat) => {
      const [{ count }] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(articlesTable)
        .where(eq(articlesTable.categoryId, cat.id));
      return { categoryName: cat.name, count: count ?? 0 };
    })
  );

  // recent activity: last 10 published articles as activity
  const recentArticles = await db
    .select({ title: articlesTable.title, createdAt: articlesTable.createdAt })
    .from(articlesTable)
    .orderBy(desc(articlesTable.createdAt))
    .limit(10);
  const recentActivity = recentArticles.map((a) => ({
    type: "article",
    description: `New article: "${a.title}"`,
    createdAt: a.createdAt.toISOString(),
  }));

  res.json({
    totalArticles: totalArticles.count ?? 0,
    publishedArticles: publishedArticles.count ?? 0,
    draftArticles: draftArticles.count ?? 0,
    totalUsers: totalUsers.count ?? 0,
    totalComments: totalComments.count ?? 0,
    totalViews: totalViews.total ?? 0,
    articlesByCategory,
    recentActivity,
  });
});

// GET /admin/articles
router.get("/admin/articles", async (req, res) => {
  const parsed = ListAdminArticlesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query params" });
    return;
  }
  const { status, limit = 20, offset = 0 } = parsed.data;
  const conditions = status ? [eq(articlesTable.status, status)] : [];
  const articles = await db
    .select()
    .from(articlesTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(articlesTable.createdAt))
    .limit(limit)
    .offset(offset);
  const [countResult] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(articlesTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined);
  const enriched = await Promise.all(articles.map(enrichArticle));
  res.json({ articles: enriched, total: countResult?.count ?? 0 });
});

export default router;
