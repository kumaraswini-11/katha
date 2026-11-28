import { BrandLogo } from "@katha/ui/components/brand-logo";
import { Button, buttonVariants } from "@katha/ui/components/shadcn-ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@katha/ui/components/shadcn-ui/sheet";
import { ThemeToggle } from "@katha/ui/components/theme-toggle";
import { cn } from "@katha/ui/lib/utils";
import { Link } from "@tanstack/react-router";
import { Menu } from "lucide-react";

export const MARKETING_NAV = [
  { hash: "why", label: "Why Katha" },
  { hash: "how", label: "How it works" },
  { hash: "security", label: "Security" },
  { hash: "faq", label: "FAQ" },
] as const;

const linkClasses =
  "rounded-md px-2.5 py-2 font-medium text-muted-foreground text-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur">
      <nav
        aria-label="Main"
        className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4"
      >
        <BrandLogo />

        {/* Desktop section navigation — hash links stay typed through TanStack Link */}
        <div className="hidden items-center gap-1 md:flex">
          {MARKETING_NAV.map((item) => (
            <Link key={item.hash} to="/" hash={item.hash} className={linkClasses}>
              {item.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button
            nativeButton={false}
            variant="ghost"
            className="hidden sm:inline-flex"
            render={<Link to="/sign-in" />}
          >
            Sign in
          </Button>
          <Button nativeButton={false} render={<Link to="/sign-up" />}>
            Get started
          </Button>

          {/* Mobile navigation — the reference design left mobile users with no
              section nav at all; a sheet keeps every link reachable. */}
          <Sheet>
            <SheetTrigger
              aria-label="Open navigation menu"
              className="inline-flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none md:hidden"
            >
              <Menu className="size-5" aria-hidden />
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetHeader>
                <SheetTitle>
                  <BrandLogo />
                </SheetTitle>
                <SheetDescription className="sr-only">Site navigation</SheetDescription>
              </SheetHeader>
              <nav aria-label="Mobile" className="mt-4 flex flex-col gap-1 px-4">
                {MARKETING_NAV.map((item) => (
                  <SheetClose
                    nativeButton={false}
                    key={item.hash}
                    render={<Link to="/" hash={item.hash} className={linkClasses} />}
                  >
                    {item.label}
                  </SheetClose>
                ))}
                <div className="mt-4 flex flex-col gap-2 border-t pt-4">
                  <SheetClose
                    nativeButton={false}
                    render={
                      <Link
                        to="/sign-in"
                        className={cn(buttonVariants({ variant: "outline" }), "w-full")}
                      />
                    }
                  >
                    Sign in
                  </SheetClose>
                  <SheetClose
                    nativeButton={false}
                    render={<Link to="/sign-up" className={cn(buttonVariants(), "w-full")} />}
                  >
                    Get started
                  </SheetClose>
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}
