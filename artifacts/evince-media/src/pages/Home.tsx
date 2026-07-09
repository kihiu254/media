import React from 'react';
import { Link } from 'wouter';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { 
  useListArticles, 
  useGetBreakingNews, 
  useGetTrendingArticles,
  Article
} from '@workspace/api-client-react';
import { Badge } from '@/components/ui/badge';
import { Clock, Eye, ChevronRight, Activity } from 'lucide-react';
import { CATEGORIES } from '@/components/layout/Shell';
import { Logo } from '@/components/ui/logo';

function ArticleCard({ article, featured = false }: { article: Article, featured?: boolean }) {
  const categoryIcon = CATEGORIES.find(c => c.name.toLowerCase() === article.categoryName.toLowerCase())?.icon;
  
  return (
    <Link href={`/article/${article.id}`} className={`group flex flex-col gap-3 ${featured ? 'md:grid md:grid-cols-2 md:gap-8' : ''}`}>
      <div className={`relative overflow-hidden rounded-sm bg-muted ${featured ? 'aspect-video md:aspect-[4/3]' : 'aspect-video'}`}>
        {article.imageUrl ? (
          <img src={article.imageUrl} alt={article.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
        ) : (
          <div className="w-full h-full bg-border flex items-center justify-center text-muted-foreground font-display text-4xl opacity-20">EVINCE</div>
        )}
        <div className="absolute top-3 left-3 flex gap-2">
          {article.isBreaking && (
            <Badge variant="destructive" className="animate-pulse">Breaking</Badge>
          )}
          <Badge variant="secondary" className="bg-background/80 backdrop-blur text-foreground border-none">
            {categoryIcon} {article.categoryName}
          </Badge>
        </div>
      </div>
      <div className="flex flex-col justify-center gap-2">
        <div className="flex items-center gap-3 text-xs font-display uppercase tracking-wider text-muted-foreground">
          <span>{format(new Date(article.publishedAt || article.createdAt), 'MMM dd, yyyy')}</span>
          <span className="flex items-center gap-1"><Clock size={12} /> {article.readingTime} MIN</span>
          <span className="flex items-center gap-1"><Eye size={12} /> {article.views}</span>
        </div>
        <h2 className={`font-display font-bold leading-tight tracking-tight group-hover:text-accent transition-colors ${featured ? 'text-3xl md:text-5xl' : 'text-xl'}`}>
          {article.title}
        </h2>
        {featured && (
          <p className="text-muted-foreground text-lg mt-2 line-clamp-3">
            {article.summary}
          </p>
        )}
        <div className="mt-2 text-sm text-foreground flex items-center gap-2">
          <span className="font-bold">{article.authorName}</span>
        </div>
      </div>
    </Link>
  );
}

export default function Home() {
  const { data: articlesData } = useListArticles({ status: 'published', limit: 11 });
  const { data: breakingNews } = useGetBreakingNews();
  const { data: trendingArticles } = useGetTrendingArticles({ limit: 5 });

  const articles = articlesData?.articles || [];
  const heroArticle = articles.length > 0 ? articles[0] : null;
  const gridArticles = articles.length > 1 ? articles.slice(1) : [];

  return (
    <div className="w-full bg-background min-h-screen pb-12">
      {/* Ticker */}
      {breakingNews && breakingNews.length > 0 && (
        <div className="w-full bg-primary text-primary-foreground border-y border-red-800 overflow-hidden flex items-center h-10 px-4">
          <div className="font-display font-bold tracking-widest uppercase text-xs mr-4 shrink-0 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
            Live
          </div>
          <div className="flex-1 overflow-hidden relative">
            <motion.div 
              className="whitespace-nowrap flex gap-8 items-center text-sm font-medium"
              animate={{ x: [0, -1000] }}
              transition={{ repeat: Infinity, duration: 20, ease: 'linear' }}
            >
              {breakingNews.map((news, i) => (
                <Link key={i} href={`/article/${news.id}`} className="hover:underline">
                  {news.title}
                </Link>
              ))}
              {/* Duplicate for seamless loop */}
              {breakingNews.map((news, i) => (
                <Link key={`dup-${i}`} href={`/article/${news.id}`} className="hover:underline">
                  {news.title}
                </Link>
              ))}
            </motion.div>
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12">
          
          <div className="lg:col-span-8 flex flex-col gap-12">
            {/* Hero */}
            {heroArticle && (
              <section>
                <div className="mb-6 pb-2 border-b-2 border-primary inline-flex">
                  <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-foreground">Top Story</h2>
                </div>
                <ArticleCard article={heroArticle} featured />
              </section>
            )}

            {/* Grid */}
            <section>
              <div className="mb-6 pb-2 border-b-2 border-border flex justify-between items-end">
                <h2 className="font-display text-2xl font-bold uppercase tracking-tight">Latest News</h2>
                <Link href="/search" className="text-sm font-display uppercase tracking-widest text-muted-foreground hover:text-accent flex items-center gap-1">
                  View All <ChevronRight size={14} />
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                {gridArticles.map((article, i) => (
                  <motion.div
                    key={article.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <ArticleCard article={article} />
                  </motion.div>
                ))}
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <aside className="lg:col-span-4 flex flex-col gap-8">
            <div className="bg-card border border-card-border p-6 rounded-sm">
              <div className="mb-6 flex items-center gap-3 border-b border-border pb-4">
                <Activity className="text-accent" />
                <h2 className="font-display text-xl font-bold uppercase tracking-tight">Trending Now</h2>
              </div>
              <div className="flex flex-col gap-6">
                {trendingArticles?.map((article, i) => (
                  <Link key={article.id} href={`/article/${article.id}`} className="group flex gap-4 items-start">
                    <span className="font-display text-4xl font-bold text-muted-foreground/30 group-hover:text-accent transition-colors leading-none">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <div className="flex flex-col gap-1">
                      <h3 className="font-bold leading-snug group-hover:text-accent transition-colors">
                        {article.title}
                      </h3>
                      <div className="flex items-center gap-2 text-xs font-display uppercase tracking-widest text-muted-foreground mt-1">
                        <span className="text-primary">{article.categoryName}</span>
                        <span>•</span>
                        <span>{article.readingTime} MIN READ</span>
                      </div>
                    </div>
                  </Link>
                ))}
                {!trendingArticles?.length && (
                  <p className="text-sm text-muted-foreground italic">No trending articles at the moment.</p>
                )}
              </div>
            </div>

            <div className="bg-accent text-accent-foreground p-8 rounded-sm text-center flex flex-col items-center gap-4">
              <Logo variant="light" className="mb-2" />
              <h3 className="font-display text-2xl font-bold uppercase leading-tight">
                The Truth, Unfiltered.
              </h3>
              <p className="text-accent-foreground/80 text-sm mb-2">
                Join 50,000+ insiders who rely on Evince Media for the stories that shape our continent.
              </p>
              <div className="w-full flex">
                <input type="email" placeholder="Email address" className="h-10 px-3 bg-white text-black text-sm w-full outline-none" />
                <button className="h-10 px-4 bg-primary text-primary-foreground font-display font-bold uppercase tracking-widest text-sm whitespace-nowrap hover:bg-primary/90 transition-colors">
                  Subscribe
                </button>
              </div>
            </div>
          </aside>

        </div>
      </div>
    </div>
  );
}
