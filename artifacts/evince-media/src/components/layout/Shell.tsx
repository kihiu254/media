import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'wouter';
import { Logo } from '@/components/ui/logo';
import { useCurrentUser } from '@/hooks/use-current-user';
import { Search, Bookmark, Menu, X, PlusSquare, LayoutDashboard, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export const CATEGORIES = [
  { slug: 'kenya', name: 'Kenya', icon: '🇰🇪' },
  { slug: 'africa', name: 'Africa', icon: '🌍' },
  { slug: 'world', name: 'World', icon: '🌎' },
  { slug: 'business', name: 'Business', icon: '💼' },
  { slug: 'technology', name: 'Technology', icon: '💻' },
  { slug: 'sports', name: 'Sports', icon: '⚽' },
  { slug: 'entertainment', name: 'Entertainment', icon: '🎬' },
  { slug: 'science', name: 'Science', icon: '🔬' },
  { slug: 'crypto', name: 'Crypto', icon: '💰' },
  { slug: 'health', name: 'Health', icon: '❤️' }
];

export function Shell({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { user, logout } = useCurrentUser();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location]);

  return (
    <div className="min-h-[100dvh] flex flex-col relative w-full overflow-x-hidden">
      <header className={cn(
        "sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 transition-all",
        scrolled ? "shadow-sm" : ""
      )}>
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button className="md:hidden p-2 -ml-2 text-foreground" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <Link href="/" className="hover:opacity-80 transition-opacity">
              <Logo />
            </Link>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1 overflow-x-auto no-scrollbar max-w-2xl mx-4 mask-edges px-2">
            {CATEGORIES.map(c => (
              <Link key={c.slug} href={`/category/${c.slug}`} className={cn(
                "px-3 py-2 text-sm font-medium whitespace-nowrap rounded-md transition-colors font-display tracking-wide uppercase hover:bg-accent hover:text-accent-foreground",
                location === `/category/${c.slug}` ? "bg-accent text-accent-foreground" : "text-muted-foreground"
              )}>
                {c.name}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 md:gap-4">
            <Link href="/search" className="p-2 text-muted-foreground hover:text-accent transition-colors">
              <Search size={20} />
            </Link>
            {user ? (
              <>
                <Link href="/bookmarks" className="p-2 text-muted-foreground hover:text-accent transition-colors">
                  <Bookmark size={20} />
                </Link>
                {(user.role === 'admin' || user.role === 'editor') && (
                  <Link href="/admin" className="hidden md:flex p-2 text-muted-foreground hover:text-accent transition-colors" title="Admin">
                    <LayoutDashboard size={20} />
                  </Link>
                )}
                {(user.role === 'journalist' || user.role === 'admin' || user.role === 'editor') && (
                  <Link href="/journalist" className="hidden md:flex p-2 text-muted-foreground hover:text-accent transition-colors" title="Write">
                    <PlusSquare size={20} />
                  </Link>
                )}
                <div className="flex items-center gap-2 pl-2 border-l border-border group relative">
                  <div className="w-8 h-8 rounded-full bg-accent text-accent-foreground flex items-center justify-center font-display font-bold text-sm cursor-pointer">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="absolute right-0 top-full mt-2 w-48 bg-card border border-border shadow-xl rounded-sm p-2 hidden group-hover:block">
                    <div className="px-3 py-2 border-b border-border mb-2">
                      <p className="text-sm font-bold">{user.name}</p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </div>
                    <button onClick={logout} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-destructive hover:bg-muted rounded-sm transition-colors text-left font-display uppercase tracking-wider">
                      <LogOut size={16} /> Sign out
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <Link href="/login" className="hidden md:block">
                <Button variant="outline" size="sm">Login</Button>
              </Link>
            )}
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden fixed inset-0 top-16 bg-background z-40 overflow-y-auto border-t border-border p-4 flex flex-col gap-6 animate-in fade-in slide-in-from-top-4">
            <nav className="flex flex-col gap-2">
              <h3 className="font-display text-muted-foreground uppercase text-xs tracking-widest mb-2 px-2">Categories</h3>
              {CATEGORIES.map(c => (
                <Link key={c.slug} href={`/category/${c.slug}`} className="px-4 py-3 rounded-md hover:bg-accent hover:text-accent-foreground flex items-center gap-3 font-display uppercase tracking-wide">
                  <span className="text-xl">{c.icon}</span>
                  {c.name}
                </Link>
              ))}
            </nav>
            <div className="h-px bg-border w-full" />
            <div className="flex flex-col gap-2">
              {!user ? (
                <Link href="/login" className="w-full">
                  <Button className="w-full" variant="accent">Login / Register</Button>
                </Link>
              ) : (
                <>
                  <div className="px-4 py-3 mb-2 flex items-center gap-3 border-b border-border">
                    <div className="w-10 h-10 rounded-full bg-accent text-accent-foreground flex items-center justify-center font-display font-bold text-lg">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-bold">{user.name}</p>
                      <p className="text-xs text-muted-foreground uppercase tracking-widest font-display">{user.role}</p>
                    </div>
                  </div>
                  <Link href="/bookmarks" className="px-4 py-3 rounded-md hover:bg-accent hover:text-accent-foreground flex items-center gap-3 font-display uppercase tracking-wide">
                    <Bookmark size={20} /> Saved Articles
                  </Link>
                  {(user.role === 'admin' || user.role === 'editor') && (
                    <Link href="/admin" className="px-4 py-3 rounded-md hover:bg-accent hover:text-accent-foreground flex items-center gap-3 font-display uppercase tracking-wide">
                      <LayoutDashboard size={20} /> Admin Dashboard
                    </Link>
                  )}
                  {(user.role === 'journalist' || user.role === 'admin' || user.role === 'editor') && (
                    <Link href="/journalist" className="px-4 py-3 rounded-md hover:bg-accent hover:text-accent-foreground flex items-center gap-3 font-display uppercase tracking-wide">
                      <PlusSquare size={20} /> Journalist Portal
                    </Link>
                  )}
                  <button onClick={logout} className="px-4 py-3 rounded-md text-destructive hover:bg-destructive hover:text-destructive-foreground flex items-center gap-3 font-display uppercase tracking-wide text-left mt-4 border border-destructive/20">
                    <LogOut size={20} /> Sign Out
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 flex flex-col">
        {children}
      </main>

      <footer className="border-t border-border bg-card mt-24">
        <div className="container mx-auto px-4 py-12 flex flex-col md:flex-row justify-between items-start gap-8">
          <div className="max-w-xs">
            <Logo className="mb-4" />
            <p className="text-sm text-muted-foreground">The most uncompromising, urgent, and definitive voice in African journalism. We go where others won't.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-8 text-sm">
            <div className="flex flex-col gap-2">
              <span className="font-display uppercase tracking-widest text-muted-foreground mb-2">Sections</span>
              <Link href="/category/kenya" className="hover:text-accent transition-colors">Kenya</Link>
              <Link href="/category/africa" className="hover:text-accent transition-colors">Africa</Link>
              <Link href="/category/world" className="hover:text-accent transition-colors">World</Link>
            </div>
            <div className="flex flex-col gap-2">
              <span className="font-display uppercase tracking-widest text-muted-foreground mb-2">About</span>
              <span className="hover:text-accent cursor-pointer transition-colors">About Us</span>
              <span className="hover:text-accent cursor-pointer transition-colors">Careers</span>
              <span className="hover:text-accent cursor-pointer transition-colors">Ethics Policy</span>
            </div>
            <div className="flex flex-col gap-2 col-span-2 md:col-span-1">
              <span className="font-display uppercase tracking-widest text-muted-foreground mb-2">Connect</span>
              <span className="hover:text-accent cursor-pointer transition-colors">Twitter / X</span>
              <span className="hover:text-accent cursor-pointer transition-colors">LinkedIn</span>
              <span className="hover:text-accent cursor-pointer transition-colors">Newsletters</span>
            </div>
          </div>
        </div>
        <div className="border-t border-border py-6 text-center text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} Evince Media. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
