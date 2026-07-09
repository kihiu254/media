import React from 'react';
import { Link } from 'wouter';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { useListBookmarks, useDeleteBookmark, getListBookmarksQueryKey } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { useCurrentUser } from '@/hooks/use-current-user';
import { BookmarkMinus, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default function BookmarksPage() {
  const { user } = useCurrentUser();
  const queryClient = useQueryClient();
  
  const { data: bookmarks, isLoading } = useListBookmarks(
    { userId: user?.id || 0 },
    { query: { enabled: !!user, queryKey: getListBookmarksQueryKey({ userId: user?.id || 0 }) } }
  );

  const deleteBookmark = useDeleteBookmark();

  if (!user) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
        <h1 className="text-3xl font-display font-bold uppercase tracking-tight mb-4">Saved Articles</h1>
        <p className="text-muted-foreground mb-8">You must be logged in to view your saved articles.</p>
        <Link href="/login">
          <Button variant="accent">Sign In</Button>
        </Link>
      </div>
    );
  }

  const handleRemove = (e: React.MouseEvent, id: number) => {
    e.preventDefault();
    e.stopPropagation();
    deleteBookmark.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListBookmarksQueryKey({ userId: user.id }) });
      }
    });
  };

  return (
    <div className="bg-background min-h-screen">
      <div className="container mx-auto px-4 py-12 max-w-5xl">
        <div className="mb-10 pb-4 border-b border-border flex items-end justify-between">
          <div>
            <h1 className="text-4xl font-display font-bold uppercase tracking-tight">Your Reading List</h1>
            <p className="text-muted-foreground mt-2 font-serif text-lg">Saved stories to read later.</p>
          </div>
          <Badge variant="secondary" className="text-lg px-4 py-1">{bookmarks?.length || 0} Saved</Badge>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : bookmarks && bookmarks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {bookmarks.map((bookmark, i) => {
              const article = bookmark.article;
              if (!article) return null;
              
              return (
                <motion.div
                  key={bookmark.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link href={`/article/${article.id}`} className="group relative flex flex-col h-full bg-card border border-border p-5 rounded-sm hover:border-accent transition-colors">
                    <button 
                      onClick={(e) => handleRemove(e, bookmark.id)}
                      className="absolute top-4 right-4 z-10 w-8 h-8 bg-background/80 backdrop-blur border border-border rounded-sm flex items-center justify-center text-muted-foreground hover:text-destructive hover:border-destructive transition-colors"
                      title="Remove bookmark"
                    >
                      <BookmarkMinus size={16} />
                    </button>
                    
                    <div className="flex items-center gap-3 text-xs font-display uppercase tracking-widest text-muted-foreground mb-4 pr-10">
                      <span className="text-primary">{article.categoryName}</span>
                      <span>•</span>
                      <span>{format(new Date(article.publishedAt || article.createdAt), 'MMM dd, yyyy')}</span>
                    </div>
                    
                    <h3 className="font-display text-2xl font-bold leading-tight mb-3 group-hover:text-accent transition-colors">
                      {article.title}
                    </h3>
                    
                    <p className="text-muted-foreground text-sm line-clamp-3 mb-6 mt-auto">
                      {article.summary}
                    </p>
                    
                    <div className="flex items-center gap-4 text-xs font-display uppercase tracking-widest text-muted-foreground pt-4 border-t border-border">
                      <span className="flex items-center gap-1"><Clock size={12} /> {article.readingTime}M READ</span>
                      <span>By {article.authorName}</span>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-32 border border-dashed border-border bg-card/50 rounded-sm">
            <h3 className="font-display text-xl uppercase tracking-widest text-muted-foreground mb-2">No bookmarks yet</h3>
            <p className="text-muted-foreground/60 mb-6">Articles you save will appear here.</p>
            <Link href="/">
              <Button variant="outline">Browse Latest News</Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
