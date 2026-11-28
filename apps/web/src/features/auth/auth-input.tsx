import { Input } from "@katha/ui/components/shadcn-ui/input";
import { cn } from "@katha/ui/lib/utils";
import type { ComponentProps } from "react";

// Auth forms standardize on h-9 inputs — the same height as the size="lg"
// actions beside them, so rows align optically across every auth screen.
export function AuthInput({ className, ...props }: ComponentProps<typeof Input>) {
  return <Input className={cn("h-9", className)} {...props} />;
}
