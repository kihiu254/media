import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { useCreateUser } from '@workspace/api-client-react';
import { useCurrentUser } from '@/hooks/use-current-user';
import { Logo } from '@/components/ui/logo';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export default function LoginPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [, setLocation] = useLocation();
  const { login } = useCurrentUser();
  const createUser = useCreateUser();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) return;

    createUser.mutate({
      data: {
        name,
        email,
        role: 'reader'
      }
    }, {
      onSuccess: (user) => {
        login(user);
        setLocation('/');
      }
    });
  };

  return (
    <div className="flex-1 flex items-center justify-center p-4 bg-background relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-accent/5 rounded-full blur-3xl pointer-events-none" />
      
      <Card className="w-full max-w-md relative z-10 border-border bg-card/50 backdrop-blur-xl">
        <CardHeader className="text-center pb-2 pt-8">
          <div className="flex justify-center mb-6">
            <Logo />
          </div>
          <h1 className="text-2xl font-display font-bold uppercase tracking-tight text-foreground">
            Access Newsroom
          </h1>
          <p className="text-muted-foreground text-sm">
            Enter your credentials to continue
          </p>
        </CardHeader>
        <CardContent className="pb-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-display uppercase tracking-widest text-muted-foreground ml-1">Full Name</label>
              <Input 
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Hunter S. Thompson"
                className="h-12 bg-background border-border focus-visible:ring-accent"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-display uppercase tracking-widest text-muted-foreground ml-1">Email Address</label>
              <Input 
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="hunter@evince.media"
                className="h-12 bg-background border-border focus-visible:ring-accent"
                required
              />
            </div>
            <Button 
              type="submit" 
              className="w-full h-12 mt-6 text-base"
              disabled={createUser.isPending}
              variant="accent"
            >
              {createUser.isPending ? 'Authenticating...' : 'Enter Newsroom'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
