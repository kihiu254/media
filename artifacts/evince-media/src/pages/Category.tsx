import React from 'react';
import { useParams, Link } from 'wouter';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { useListArticles, Article } from '@workspace/api-client-react';
import { Clock, Eye } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { CATEGORIES } from '@/components/layout/Shell';

export default function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const categoryInfo = CATEGORIES.find(c => c.slug === slug);
  const { data: articlesData, isLoading } = useListArticles({ 
    category: slug, 
    status: 'published',
    limit: 20 
  }, { query: { enabled: !!slug, queryKey: ['articles', slug] } });

  const articles = articlesData?.articles || [];

  return (
    <div className="bg-background min-h-screen">
      <div className="bg-card border-b border-border py-16 px-4">
        <div className="container mx-auto text-center">
          <div className="text-6xl mb-6">{categoryInfo?.icon}</div>
          <h1 className="text-4xl md:text-6xl font-display font-bold uppercase tracking-tight mb-4">
            {categoryInfo?.name || slug}
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            The latest, most critical updates and deep-dives regarding {categoryInfo?.name || slug}, delivered with uncompromising urgency.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {isLoading ? (
          <div className="flex justify-center py-20">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : articles.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {articles.map((article, i) => (
              <motion.div
                key={article.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link href={`/article/${article.id}`} className="group flex flex-col h-full bg-card border border-border rounded-sm overflow-hidden hover:border-accent transition-colors">
                  <div className="relative aspect-[4/3] bg-muted overflow-hidden">
                    {article.imageUrl ? (
                      <img src={article.imageUrl} alt={article.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground font-display text-3xl opacity-20">EVINCE</div>
                    )}
                    {article.isBreaking && (
                      <div className="absolute top-3 left-3">
                        <Badge variant="destructive" className="animate-pulse">Breaking</Badge>
                      </div>
                    )}
                  </div>
                  <div className="p-5 flex flex-col flex-1">
                    <div className="flex items-center gap-3 text-xs font-display uppercase tracking-widest text-muted-foreground mb-3">
                      <span>{format(new Date(article.publishedAt || article.createdAt), 'MMM dd')}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1"><Clock size={12} /> {article.readingTime}M</span>
                    </div>
                    <h2 className="font-display text-xl font-bold leading-tight mb-3 group-hover:text-accent transition-colors">
                      {article.title}
                    </h2>
                    <p className="text-muted-foreground text-sm line-clamp-2 mt-auto">
                      {article.summary}
                    </p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 text-muted-foreground">
            No articles published in this category yet.
          </div>
        )}
      </div>
    </div>
  );
}
