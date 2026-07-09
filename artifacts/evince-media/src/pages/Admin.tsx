import React, { useEffect } from 'react';
import { useLocation } from 'wouter';
import { useGetAdminStats } from '@workspace/api-client-react';
import { useCurrentUser } from '@/hooks/use-current-user';
import { format } from 'date-fns';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell 
} from 'recharts';
import { 
  FileText, Users, Eye, MessageSquare, Activity, AlertTriangle
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

export default function AdminPage() {
  const { user } = useCurrentUser();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!user || (user.role !== 'admin' && user.role !== 'editor')) {
      setLocation('/');
    }
  }, [user, setLocation]);

  const { data: stats, isLoading } = useGetAdminStats({
    query: { enabled: !!user && (user.role === 'admin' || user.role === 'editor'), queryKey: ['admin-stats'] }
  });

  if (!user || (user.role !== 'admin' && user.role !== 'editor')) return null;

  if (isLoading || !stats) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const statCards = [
    { title: 'Total Articles', value: stats.totalArticles, icon: <FileText className="text-muted-foreground" size={20} /> },
    { title: 'Published', value: stats.publishedArticles, icon: <Activity className="text-accent" size={20} /> },
    { title: 'Drafts', value: stats.draftArticles, icon: <FileText className="text-muted-foreground" size={20} /> },
    { title: 'Total Users', value: stats.totalUsers, icon: <Users className="text-muted-foreground" size={20} /> },
    { title: 'Total Comments', value: stats.totalComments, icon: <MessageSquare className="text-muted-foreground" size={20} /> },
    { title: 'Total Views', value: stats.totalViews.toLocaleString(), icon: <Eye className="text-muted-foreground" size={20} /> },
  ];

  // Recharts theme colors based on CSS vars
  const isDark = document.documentElement.classList.contains('dark');
  const chartColor = isDark ? '#0066FF' : '#0066FF'; // Electric blue
  const gridColor = isDark ? '#333333' : '#e5e5e5';
  const textColor = isDark ? '#999999' : '#666666';

  return (
    <div className="bg-background min-h-screen">
      <div className="container mx-auto px-4 py-8">
        
        <div className="mb-8">
          <h1 className="text-3xl font-display font-bold uppercase tracking-tight">Control Room</h1>
          <p className="text-muted-foreground mt-1">Platform analytics and oversight.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          {statCards.map((stat, i) => (
            <Card key={i} className="bg-card border-border">
              <CardContent className="p-4 flex flex-col gap-2">
                <div className="flex justify-between items-start">
                  <span className="text-xs font-display uppercase tracking-widest text-muted-foreground">{stat.title}</span>
                  {stat.icon}
                </div>
                <span className="text-3xl font-display font-bold">{stat.value}</span>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Chart */}
          <Card className="lg:col-span-2 border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart className="text-accent" /> Articles by Category
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.articlesByCategory} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                    <XAxis 
                      dataKey="categoryName" 
                      stroke={textColor} 
                      fontSize={12} 
                      tickLine={false}
                      axisLine={false}
                      fontFamily="var(--font-display)"
                      tickFormatter={(val) => val.toUpperCase()}
                    />
                    <YAxis 
                      stroke={textColor} 
                      fontSize={12} 
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip 
                      cursor={{ fill: isDark ? '#222' : '#f5f5f5' }}
                      contentStyle={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)', borderRadius: '2px', color: 'var(--color-foreground)' }}
                      itemStyle={{ color: chartColor, fontWeight: 'bold' }}
                    />
                    <Bar dataKey="count" fill={chartColor} radius={[2, 2, 0, 0]}>
                      {stats.articlesByCategory.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={index === 0 ? 'hsl(0 72% 51%)' : chartColor} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card className="border-border flex flex-col">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="text-primary" /> System Feed
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 overflow-auto max-h-[300px] pr-2">
              <div className="space-y-4">
                {stats.recentActivity.map((activity, i) => (
                  <div key={i} className="flex gap-3 border-b border-border pb-4 last:border-0 last:pb-0">
                    <div className="mt-1">
                      {activity.type === 'ARTICLE_CREATED' ? <FileText size={16} className="text-accent" /> :
                       activity.type === 'USER_JOINED' ? <Users size={16} className="text-muted-foreground" /> :
                       activity.type === 'BREAKING_NEWS' ? <AlertTriangle size={16} className="text-destructive animate-pulse" /> :
                       <Activity size={16} className="text-muted-foreground" />}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{activity.description}</p>
                      <p className="text-xs text-muted-foreground font-display uppercase tracking-widest mt-1">
                        {format(new Date(activity.createdAt), 'MMM dd, HH:mm')}
                      </p>
                    </div>
                  </div>
                ))}
                {!stats.recentActivity.length && (
                  <p className="text-muted-foreground text-sm italic">No recent activity.</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Dummy Table for visual completeness since we don't have a direct users list hook in the request but we can pretend to use recent activity or just use standard table layout */}
        <Card className="border-border">
          <CardHeader>
            <CardTitle>Recent Administrative Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Event</TableHead>
                  <TableHead>Details</TableHead>
                  <TableHead className="text-right">Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats.recentActivity.map((act, i) => (
                  <TableRow key={i}>
                    <TableCell>
                      <Badge variant={act.type === 'BREAKING_NEWS' ? 'destructive' : 'secondary'} className="font-mono text-[10px]">
                        {act.type}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium">{act.description}</TableCell>
                    <TableCell className="text-right text-muted-foreground font-display text-xs uppercase tracking-widest">
                      {format(new Date(act.createdAt), 'MMM dd, HH:mm')}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
