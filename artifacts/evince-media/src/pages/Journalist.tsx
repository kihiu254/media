import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { 
  useListAdminArticles, 
  useCreateArticle, 
  useUpdateArticle, 
  useDeleteArticle,
  getListAdminArticlesQueryKey,
  Article
} from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { useCurrentUser } from '@/hooks/use-current-user';
import { format } from 'date-fns';
import { 
  Pencil, Trash2, Plus, AlertCircle, FileText, Upload
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { CATEGORIES } from '@/components/layout/Shell';

export default function JournalistPage() {
  const { user } = useCurrentUser();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  
  const [activeTab, setActiveTab] = useState<'draft' | 'published'>('draft');
  const [isEditing, setIsEditing] = useState(false);
  const [editingArticleId, setEditingArticleId] = useState<number | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    summary: '',
    content: '',
    categoryId: 1,
    imageUrl: '',
    tags: '',
    status: 'draft' as 'draft' | 'published' | 'archived',
    isBreaking: false
  });

  useEffect(() => {
    if (!user || user.role === 'reader') {
      setLocation('/');
    }
  }, [user, setLocation]);

  const { data: articlesData, isLoading } = useListAdminArticles(
    { status: activeTab },
    { query: { enabled: !!user && user.role !== 'reader', queryKey: getListAdminArticlesQueryKey({ status: activeTab }) } }
  );

  const articles = articlesData?.articles || [];

  const createArticle = useCreateArticle();
  const updateArticle = useUpdateArticle();
  const deleteArticle = useDeleteArticle();

  const handleEdit = (article: Article) => {
    setEditingArticleId(article.id);
    setFormData({
      title: article.title,
      summary: article.summary,
      content: article.content,
      categoryId: article.categoryId,
      imageUrl: article.imageUrl || '',
      tags: article.tags.join(', '),
      status: article.status,
      isBreaking: article.isBreaking
    });
    setIsEditing(true);
  };

  const handleNew = () => {
    setEditingArticleId(null);
    setFormData({
      title: '',
      summary: '',
      content: '',
      categoryId: 1, // Default to first category
      imageUrl: '',
      tags: '',
      status: 'draft',
      isBreaking: false
    });
    setIsEditing(true);
  };

  const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this article?')) {
      deleteArticle.mutate({ id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListAdminArticlesQueryKey({ status: activeTab }) });
        }
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const payload = {
      title: formData.title,
      summary: formData.summary,
      content: formData.content,
      categoryId: Number(formData.categoryId),
      authorId: user.id,
      imageUrl: formData.imageUrl || undefined,
      tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
      status: formData.status,
      isBreaking: formData.isBreaking
    };

    if (editingArticleId) {
      updateArticle.mutate({ id: editingArticleId, data: payload }, {
        onSuccess: () => {
          setIsEditing(false);
          queryClient.invalidateQueries({ queryKey: getListAdminArticlesQueryKey({ status: activeTab }) });
        }
      });
    } else {
      createArticle.mutate({ data: payload }, {
        onSuccess: () => {
          setIsEditing(false);
          queryClient.invalidateQueries({ queryKey: getListAdminArticlesQueryKey({ status: activeTab }) });
        }
      });
    }
  };

  if (!user || user.role === 'reader') return null;

  return (
    <div className="bg-background min-h-screen">
      <div className="container mx-auto px-4 py-8">
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold uppercase tracking-tight">Journalist Desk</h1>
            <p className="text-muted-foreground mt-1">Manage your stories and breaking news.</p>
          </div>
          {!isEditing && (
            <Button onClick={handleNew} variant="accent" className="flex items-center gap-2">
              <Plus size={16} /> New Story
            </Button>
          )}
        </div>

        {isEditing ? (
          <div className="bg-card border border-border p-6 rounded-sm">
            <div className="flex items-center justify-between mb-6 border-b border-border pb-4">
              <h2 className="font-display text-xl font-bold uppercase tracking-tight flex items-center gap-2">
                <FileText className="text-primary" /> 
                {editingArticleId ? 'Edit Story' : 'Draft New Story'}
              </h2>
              <Button variant="ghost" onClick={() => setIsEditing(false)}>Cancel</Button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-4">
                  <div>
                    <label className="text-xs font-display uppercase tracking-widest text-muted-foreground ml-1">Headline</label>
                    <Input 
                      value={formData.title} 
                      onChange={e => setFormData({...formData, title: e.target.value})} 
                      required 
                      className="text-lg font-bold h-12"
                      placeholder="Enter a compelling headline..."
                    />
                  </div>
                  <div>
                    <label className="text-xs font-display uppercase tracking-widest text-muted-foreground ml-1">Summary (AI Briefing)</label>
                    <Textarea 
                      value={formData.summary} 
                      onChange={e => setFormData({...formData, summary: e.target.value})} 
                      required 
                      className="h-24"
                      placeholder="A short, hard-hitting summary of the story..."
                    />
                  </div>
                  <div>
                    <label className="text-xs font-display uppercase tracking-widest text-muted-foreground ml-1">Full Story</label>
                    <Textarea 
                      value={formData.content} 
                      onChange={e => setFormData({...formData, content: e.target.value})} 
                      required 
                      className="min-h-[400px] font-serif text-lg leading-relaxed p-4"
                      placeholder="Write the truth here..."
                    />
                  </div>
                </div>

                <div className="space-y-6 bg-muted/30 p-4 rounded-sm border border-border">
                  <div>
                    <label className="text-xs font-display uppercase tracking-widest text-muted-foreground ml-1">Category</label>
                    <select 
                      value={formData.categoryId}
                      onChange={e => setFormData({...formData, categoryId: parseInt(e.target.value)})}
                      className="flex h-10 w-full rounded-sm border border-input bg-card px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring mt-1"
                    >
                      {CATEGORIES.map((c, i) => (
                        <option key={c.slug} value={i + 1}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-display uppercase tracking-widest text-muted-foreground ml-1">Hero Image URL</label>
                    <div className="relative mt-1">
                      <Upload className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
                      <Input 
                        value={formData.imageUrl} 
                        onChange={e => setFormData({...formData, imageUrl: e.target.value})} 
                        className="pl-10"
                        placeholder="https://..."
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-display uppercase tracking-widest text-muted-foreground ml-1">Tags (comma separated)</label>
                    <Input 
                      value={formData.tags} 
                      onChange={e => setFormData({...formData, tags: e.target.value})} 
                      className="mt-1"
                      placeholder="politics, election, nairobi"
                    />
                  </div>

                  <div className="pt-4 border-t border-border">
                    <label className="flex items-center gap-3 cursor-pointer p-3 border border-destructive/30 bg-destructive/5 rounded-sm">
                      <input 
                        type="checkbox" 
                        checked={formData.isBreaking}
                        onChange={e => setFormData({...formData, isBreaking: e.target.checked})}
                        className="w-4 h-4 accent-destructive"
                      />
                      <span className="font-display uppercase tracking-widest text-sm text-destructive font-bold flex items-center gap-2">
                        <AlertCircle size={16} /> Mark as Breaking News
                      </span>
                    </label>
                  </div>

                  <div>
                    <label className="text-xs font-display uppercase tracking-widest text-muted-foreground ml-1">Status</label>
                    <select 
                      value={formData.status}
                      onChange={e => setFormData({...formData, status: e.target.value as 'draft' | 'published'})}
                      className="flex h-10 w-full rounded-sm border border-input bg-card px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring mt-1 font-bold"
                    >
                      <option value="draft">Save as Draft</option>
                      {user.role === 'admin' || user.role === 'editor' ? (
                        <option value="published">Publish Immediately</option>
                      ) : null}
                    </select>
                  </div>

                  <Button 
                    type="submit" 
                    variant={formData.status === 'published' ? 'accent' : 'default'}
                    className="w-full h-12 text-base mt-4"
                    disabled={createArticle.isPending || updateArticle.isPending}
                  >
                    {createArticle.isPending || updateArticle.isPending ? 'Saving...' : formData.status === 'published' ? 'Publish Story' : 'Save Draft'}
                  </Button>
                </div>
              </div>
            </form>
          </div>
        ) : (
          <>
            <div className="flex gap-1 border-b border-border mb-6">
              <button 
                onClick={() => setActiveTab('draft')}
                className={`px-6 py-3 font-display uppercase tracking-widest text-sm font-bold border-b-2 transition-colors ${activeTab === 'draft' ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/50'}`}
              >
                Drafts
              </button>
              <button 
                onClick={() => setActiveTab('published')}
                className={`px-6 py-3 font-display uppercase tracking-widest text-sm font-bold border-b-2 transition-colors ${activeTab === 'published' ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/50'}`}
              >
                Published
              </button>
            </div>

            {isLoading ? (
              <div className="flex justify-center py-12">
                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : articles.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {articles.map((article) => (
                  <div key={article.id} className="bg-card border border-border p-5 rounded-sm flex flex-col hover:border-muted-foreground transition-colors group">
                    <div className="flex items-center justify-between mb-3">
                      <Badge variant={article.status === 'published' ? 'accent' : 'secondary'}>
                        {article.status}
                      </Badge>
                      {article.isBreaking && <Badge variant="destructive" className="animate-pulse">Breaking</Badge>}
                    </div>
                    <h3 className="font-display text-xl font-bold leading-tight mb-2 group-hover:text-accent transition-colors">
                      {article.title}
                    </h3>
                    <p className="text-muted-foreground text-sm line-clamp-2 mb-4 flex-1">
                      {article.summary}
                    </p>
                    <div className="flex items-center justify-between text-xs text-muted-foreground font-display uppercase tracking-widest border-t border-border pt-4">
                      <span>{format(new Date(article.publishedAt || article.createdAt), 'MMM dd, yyyy')}</span>
                      <div className="flex gap-2">
                        <button onClick={() => handleEdit(article)} className="p-1.5 hover:text-accent hover:bg-accent/10 rounded-sm transition-colors">
                          <Pencil size={16} />
                        </button>
                        <button onClick={() => handleDelete(article.id)} className="p-1.5 hover:text-destructive hover:bg-destructive/10 rounded-sm transition-colors">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 border border-dashed border-border bg-card/30 rounded-sm">
                <p className="text-muted-foreground font-display uppercase tracking-widest mb-4">No {activeTab} articles found</p>
                <Button onClick={handleNew} variant="outline" className="border-accent text-accent">Write a story</Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
