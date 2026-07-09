import React from 'react';
import { cn } from '@/lib/utils';

export function Logo({ className, variant = 'default' }: { className?: string, variant?: 'default' | 'light' }) {
  return (
    <div className={cn("flex flex-col items-start leading-none select-none", className)}>
      <div className="flex items-center gap-1">
        <span className={cn("text-3xl font-bold font-display tracking-tight text-foreground", variant === 'light' && "text-white")}>EVINCE</span>
        <div className="w-2 h-2 bg-primary"></div>
      </div>
      <span className={cn("text-[0.65rem] font-medium tracking-[0.3em] text-muted-foreground uppercase", variant === 'light' && "text-gray-300")}>Media</span>
    </div>
  );
}
