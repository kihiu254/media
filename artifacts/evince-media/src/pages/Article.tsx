import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'wouter';
import { format } from 'date-fns';
import { motion, useScroll, useSpring } from 'framer-motion';
import {
  useGetArticle,
  useGetRelatedArticles,
  useListComments,
  useCreateComment,
  useListBookmarks,
  useCreateBookmark,
  useDeleteBookmark,
  getListCommentsQueryKey,
  getListBookmarksQueryKey
} from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { useCurrentUser } from '@/hooks/use-current-user';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Clock, Eye, Share2, Bookmark, BookmarkCheck, Bot, User as UserIcon, MessageSquare } from 'lucide-react';
import { CATEGORIES } from '@/components/layout/Shell';

export default function ArticlePage() {
  const { id } = useParams<{ id: string }>();
  const articleId = parseInt(id, 10);
  const { user } = useCurrentUser();
  const queryClient = useQueryClient();
  
  const { data: article, isLoading } = useGetArticle(articleId);
  const { data: relatedArticles } = useGetRelatedArticles(articleId);
  const { data: comments } = useListComments({ articleId }, { query: { enabled: !!articleId, queryKey: getListCommentsQueryKey({ articleId }) } });
  
  // Bookmarks
  const { data: userBookmarks } = useListBookmarks(
    { userId: user?.id || 0 }, 
    { query: { enabled: !!user, queryKey: getListBookmarksQueryKey({ userId: user?.id || 0 }) } }
  );
  const bookmark = userBookmarks?.find(b => b.articleId === articleId);
  const isBookmarked = !!bookmark;
  
  const createBookmark = useCreateBookmark();
  const deleteBookmark = useDeleteBookmark();

  // Comments form
  const [commentContent, setCommentContent] = useState('');
  const createComment = useCreateComment();

  // Progress Bar
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!article) return <div className="text-center py-20">Article not found</div>;

  const categoryIcon = CATEGORIES.find(c => c.name.toLowerCase() === article.categoryName.toLowerCase())?.icon;

  const handleBookmarkToggle = () => {
    if (!user) {
      alert("Please login to save articles.");
      return;
    }
    if (isBookmarked && bookmark) {
      deleteBookmark.mutate({ id: bookmark.id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListBookmarksQueryKey({ userId: user.id }) });
        }
      });
    } else {
      createBookmark.mutate({ data: { userId: user.id, articleId } }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListBookmarksQueryKey({ userId: user.id }) });
        }
      });
    }
  };

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !commentContent.trim()) return;
    
    createComment.mutate({
      data: {
        articleId,
        userId: user.id,
        content: commentContent
      }
    }, {
      onSuccess: () => {
        setCommentContent('');
        queryClient.invalidateQueries({ queryKey: getListCommentsQueryKey({ articleId }) });
      }
    });
  };

  return (
    <div className="bg-background min-h-screen relative">
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-primary origin-left z-[60]"
        style={{ scaleX }}
      />
      
      {/* Hero Section */}
      <div className="container mx-auto px-4 pt-8 pb-12 max-w-4xl">
        <div className="flex flex-wrap items-center gap-3 mb-6">
          {article.isBreaking && <Badge variant="destructive" className="animate-pulse">Breaking</Badge>}
          <Badge variant="outline" className="border-border text-foreground">
            {categoryIcon} {article.categoryName}
          </Badge>
          <span className="text-muted-foreground text-sm font-display uppercase tracking-widest flex items-center gap-2">
            <Clock size={14} /> {article.readingTime} min read
          </span>
          <span className="text-muted-foreground text-sm font-display uppercase tracking-widest flex items-center gap-2">
            <Eye size={14} /> {article.views} views
          </span>
        </div>

        <h1 className="text-4xl md:text-6xl font-display font-bold leading-[1.1] tracking-tight mb-6">
          {article.title}
        </h1>

        <p className="text-xl md:text-2xl text-muted-foreground font-serif leading-relaxed mb-8 border-l-4 border-primary pl-6">
          {article.summary}
        </p>

        <div className="flex items-center justify-between py-6 border-y border-border mb-12">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-accent text-accent-foreground flex items-center justify-center font-display font-bold text-xl">
              {article.authorName.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-bold text-foreground">{article.authorName}</p>
              <p className="text-sm text-muted-foreground font-display uppercase tracking-widest">
                {format(new Date(article.publishedAt || article.createdAt), 'MMMM dd, yyyy - HH:mm')}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={handleBookmarkToggle} className={isBookmarked ? "text-accent border-accent" : ""}>
              {isBookmarked ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
            </Button>
            <Button variant="outline" size="icon" onClick={() => navigator.clipboard.writeText(window.location.href)}>
              <Share2 size={18} />
            </Button>
          </div>
        </div>

        {article.imageUrl && (
          <div className="mb-12 rounded-sm overflow-hidden aspect-video bg-muted border border-border">
            <img src={article.imageUrl} alt={article.title} className="w-full h-full object-cover" />
          </div>
        )}

        <div className="prose prose-lg dark:prose-invert prose-headings:font-display prose-headings:uppercase prose-headings:tracking-tight max-w-none mb-12 text-foreground/90 font-serif leading-relaxed">
          {/* Simple markdown-ish rendering */}
          {article.content.split('\n\n').map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>

        {/* AI Summary Box */}
        <div className="bg-accent/10 border border-accent p-6 rounded-sm mb-12 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-accent/20 rounded-full blur-2xl -mr-10 -mt-10" />
          <div className="flex items-center gap-3 mb-4 text-accent font-display uppercase tracking-widest font-bold">
            <Bot size={20} /> AI Briefing
          </div>
          <p className="text-foreground text-sm leading-relaxed relative z-10">
            {article.summary}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 mb-16 pb-8 border-b border-border">
          {article.tags.map(tag => (
            <Badge key={tag} variant="secondary" className="font-sans lowercase tracking-normal bg-muted">
              #{tag}
            </Badge>
          ))}
        </div>

        {/* Comments Section */}
        <div className="mb-16">
          <div className="flex items-center gap-3 mb-8">
            <MessageSquare className="text-primary" />
            <h3 className="font-display text-2xl font-bold uppercase tracking-tight">The Conversation ({comments?.length || 0})</h3>
          </div>

          {user ? (
            <form onSubmit={handlePostComment} className="mb-10">
              <Textarea 
                value={commentContent}
                onChange={e => setCommentContent(e.target.value)}
                placeholder="Share your perspective..."
                className="mb-4 bg-muted/30 border-border"
                required
              />
              <Button type="submit" variant="accent" disabled={createComment.isPending}>
                {createComment.isPending ? 'Posting...' : 'Post Comment'}
              </Button>
            </form>
          ) : (
            <div className="bg-muted p-6 rounded-sm text-center mb-10 border border-border">
              <p className="text-muted-foreground mb-4 font-display uppercase tracking-widest text-sm">Join the discussion</p>
              <Link href="/login">
                <Button variant="outline">Sign in to comment</Button>
              </Link>
            </div>
          )}

          <div className="space-y-6">
            {comments?.map(comment => (
              <div key={comment.id} className="flex gap-4">
                <div className="w-10 h-10 rounded-full bg-muted border border-border flex items-center justify-center shrink-0">
                  <UserIcon size={20} className="text-muted-foreground" />
                </div>
                <div className="flex-1">
                  <div className="bg-card border border-border p-4 rounded-sm">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-sm">{comment.userName}</span>
                      <span className="text-xs text-muted-foreground font-display uppercase tracking-widest">
                        {format(new Date(comment.createdAt), 'MMM dd, yyyy')}
                      </span>
                    </div>
                    <p className="text-sm text-foreground/80">{comment.content}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Related Articles */}
        {relatedArticles && relatedArticles.length > 0 && (
          <div>
            <h3 className="font-display text-2xl font-bold uppercase tracking-tight border-b-2 border-border pb-2 mb-6">More from Evince</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {relatedArticles.map(rel => (
                <Link key={rel.id} href={`/article/${rel.id}`} className="group block bg-card border border-border rounded-sm overflow-hidden hover:border-accent transition-colors">
                  {rel.imageUrl && (
                    <div className="aspect-video w-full overflow-hidden bg-muted">
                      <img src={rel.imageUrl} alt={rel.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    </div>
                  )}
                  <div className="p-4">
                    <div className="flex items-center gap-2 text-xs font-display uppercase tracking-widest text-muted-foreground mb-2">
                      <span className="text-primary">{rel.categoryName}</span>
                      <span>•</span>
                      <span>{rel.readingTime} MIN</span>
                    </div>
                    <h4 className="font-bold leading-tight group-hover:text-accent transition-colors">{rel.title}</h4>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
