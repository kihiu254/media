import * as React from "react"
import { cn } from "@/lib/utils"

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'outline' | 'ghost' | 'accent' | 'destructive';
  size?: 'default' | 'sm' | 'lg' | 'icon';
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'default', ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center whitespace-nowrap rounded-sm text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 font-display uppercase tracking-wider",
          {
            'bg-primary text-primary-foreground shadow hover:bg-primary/90': variant === 'default',
            'bg-accent text-accent-foreground shadow hover:bg-accent/90': variant === 'accent',
            'bg-destructive text-destructive-foreground shadow hover:bg-destructive/90': variant === 'destructive',
            'border border-border bg-transparent shadow-sm hover:bg-accent hover:text-accent-foreground': variant === 'outline',
            'hover:bg-accent hover:text-accent-foreground': variant === 'ghost',
            'h-9 px-4 py-2': size === 'default',
            'h-8 rounded-sm px-3 text-xs': size === 'sm',
            'h-10 rounded-sm px-8': size === 'lg',
            'h-9 w-9': size === 'icon',
          },
          className
        )}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

// Compatibility shim used by alert-dialog, calendar, pagination
export const buttonVariants = (opts?: { variant?: ButtonProps['variant']; size?: ButtonProps['size']; className?: string }) => {
  const { variant = 'default', size = 'default', className = '' } = opts ?? {};
  const base = "inline-flex items-center justify-center whitespace-nowrap rounded-sm text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 font-display uppercase tracking-wider";
  const v: Record<string, string> = {
    default: 'bg-primary text-primary-foreground shadow hover:bg-primary/90',
    accent: 'bg-accent text-accent-foreground shadow hover:bg-accent/90',
    destructive: 'bg-destructive text-destructive-foreground shadow hover:bg-destructive/90',
    outline: 'border border-border bg-transparent shadow-sm hover:bg-accent hover:text-accent-foreground',
    ghost: 'hover:bg-accent hover:text-accent-foreground',
    link: 'text-primary underline-offset-4 hover:underline',
    secondary: 'bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80',
  };
  const s: Record<string, string> = {
    default: 'h-9 px-4 py-2',
    sm: 'h-8 rounded-sm px-3 text-xs',
    lg: 'h-10 rounded-sm px-8',
    icon: 'h-9 w-9',
  };
  return [base, v[variant] ?? v.default, s[size] ?? s.default, className].filter(Boolean).join(' ');
};

export { Button }
