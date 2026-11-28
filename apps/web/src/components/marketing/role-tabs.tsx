import { Tabs, TabsContent, TabsList, TabsTrigger } from "@katha/ui/components/shadcn-ui/tabs";
import { Check } from "lucide-react";
import type { ReactNode } from "react";

export type Role = {
  id: string;
  label: string;
  icon: ReactNode;
  title: string;
  description: string;
  points: string[];
};

export function RoleTabs({ roles }: { roles: Role[] }) {
  return (
    <Tabs defaultValue={roles[0]?.id}>
      <TabsList className="mb-6 h-auto flex-wrap">
        {roles.map((role) => (
          <TabsTrigger key={role.id} value={role.id} className="gap-2">
            {role.icon}
            {role.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {roles.map((role) => (
        <TabsContent key={role.id} value={role.id}>
          <div className="grid gap-6 rounded-xl border bg-card p-6 sm:grid-cols-2 sm:items-center sm:gap-10 sm:p-8">
            <div>
              <span className="mb-4 flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary [&_svg]:size-5">
                {role.icon}
              </span>
              <h3 className="mb-2 text-lg font-semibold">{role.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{role.description}</p>
            </div>
            <ul className="flex flex-col gap-2.5">
              {role.points.map((point) => (
                <li key={point} className="flex items-start gap-2.5 text-sm">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  {point}
                </li>
              ))}
            </ul>
          </div>
        </TabsContent>
      ))}
    </Tabs>
  );
}
