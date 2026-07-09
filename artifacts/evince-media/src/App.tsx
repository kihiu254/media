import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import NotFound from '@/pages/not-found';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import { useEffect } from 'react';

import { Shell } from '@/components/layout/Shell';
import Home from '@/pages/Home';
import ArticlePage from '@/pages/Article';
import CategoryPage from '@/pages/Category';
import SearchPage from '@/pages/Search';
import BookmarksPage from '@/pages/Bookmarks';
import JournalistPage from '@/pages/Journalist';
import AdminPage from '@/pages/Admin';
import LoginPage from '@/pages/Login';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    }
  }
});

function Router() {
  return (
    <Shell>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/article/:id" component={ArticlePage} />
        <Route path="/category/:slug" component={CategoryPage} />
        <Route path="/search" component={SearchPage} />
        <Route path="/bookmarks" component={BookmarksPage} />
        <Route path="/journalist" component={JournalistPage} />
        <Route path="/admin" component={AdminPage} />
        <Route path="/login" component={LoginPage} />
        <Route component={NotFound} />
      </Switch>
    </Shell>
  );
}

function App() {
  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
        <Router />
      </WouterRouter>
    </QueryClientProvider>
  );
}

export default App;
