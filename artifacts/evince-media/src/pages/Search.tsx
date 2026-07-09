import React, { useState, useEffect } from 'react';
import { Link } from 'wouter';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { useListArticles } from '@workspace/api-client-react';
import { Search as SearchIcon, Clock, Eye } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { CATEGORIES } from '@/components/layout/Shell';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query), 500);
    return () => clearTimeout(t);
  }, [query]);

  const { data: articlesData, isLoading } = useListArticles(
    { search: debouncedQuery, status: 'published', limit: 20 },
    { query: { enabled: true, queryKey: ['articles-search', debouncedQuery] } }
  );

  const articles = articlesData?.articles || [];

  return (
    <div className="bg-background min-h-screen">
      <div className="bg-card border-b border-border py-12 px-4">
        <div className="container mx-auto max-w-3xl relative">
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-6 h-6" />
          <Input 
            type="search"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search news, topics, authors..."
            className="w-full h-16 pl-14 text-xl font-display uppercase tracking-wide bg-background border-2 border-border focus-visible:border-accent rounded-none"
            autoFocus
          />
        </div>
        <div className="container mx-auto max-w-3xl mt-6 flex flex-wrap gap-2 justify-center">
          {CATEGORIES.map(c => (
            <Link key={c.slug} href={`/category/${c.slug}`}>
              <Badge variant="secondary" className="hover:bg-accent hover:text-accent-foreground cursor-pointer transition-colors px-3 py-1">
                {c.icon} {c.name}
              </Badge>
            </Link>
          ))}
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-4xl">
        {debouncedQuery && (
          <h2 className="font-display text-xl uppercase tracking-widest text-muted-foreground mb-8">
            Results for <span className="text-foreground font-bold">"{debouncedQuery}"</span>
          </h2>
        )}

        {isLoading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : articles.length > 0 ? (
          <div className="flex flex-col gap-6">
            {articles.map((article, i) => (
              <motion.div
                key={article.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link href={`/article/${article.id}`} className="group flex flex-col sm:flex-row gap-6 bg-card border border-border p-4 rounded-sm hover:border-accent transition-colors">
                  {article.imageUrl && (
                    <div className="w-full sm:w-48 aspect-video sm:aspect-square bg-muted shrink-0 overflow-hidden">
                      <img src={article.imageUrl} alt={article.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    </div>
                  )}
                  <div className="flex flex-col justify-center py-2">
                    <div className="flex items-center gap-3 text-xs font-display uppercase tracking-widest text-muted-foreground mb-2">
                      <span className="text-primary">{article.categoryName}</span>
                      <span>•</span>
                      <span>{format(new Date(article.publishedAt || article.createdAt), 'MMM dd, yyyy')}</span>
                    </div>
                    <h3 className="font-display text-2xl font-bold leading-tight mb-2 group-hover:text-accent transition-colors">
                      {article.title}
                    </h3>
                    <p className="text-muted-foreground text-sm line-clamp-2 mb-3">
                      {article.summary}
                    </p>
                    <div className="flex items-center gap-4 text-xs font-display uppercase tracking-widest text-muted-foreground mt-auto">
                      <span>By {article.authorName}</span>
                      <span className="flex items-center gap-1"><Clock size={12} /> {article.readingTime}M</span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        ) : (
          debouncedQuery && (
            <div className="text-center py-20 text-muted-foreground">
              No articles found matching your search.
            </div>
          )
        )}
      </div>
    </div>
  );
}
