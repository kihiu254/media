import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex w-full flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <h1 className="text-[8rem] font-display font-bold leading-none text-muted-foreground/20">404</h1>
      <h2 className="text-2xl font-display uppercase tracking-widest mt-4 mb-2">Page Not Found</h2>
      <p className="text-muted-foreground max-w-md mx-auto mb-8">
        The story you are looking for has been retracted, moved, or never existed in the first place.
      </p>
      <Link href="/">
        <Button variant="accent" size="lg">Return to Newsroom</Button>
      </Link>
    </div>
  );
}
