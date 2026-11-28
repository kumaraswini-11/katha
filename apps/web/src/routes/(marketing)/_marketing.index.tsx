import { Badge } from "@katha/ui/components/shadcn-ui/badge";
import { Button } from "@katha/ui/components/shadcn-ui/button";
import { SITE } from "@katha/ui/lib/site";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Briefcase,
  Gauge,
  KeyRound,
  Lock,
  Megaphone,
  MessagesSquare,
  ScrollText,
  Search,
  Users,
} from "lucide-react";

import { ChatPreview } from "@/components/marketing/chat-preview";
import { FeatureCard } from "@/components/marketing/feature-card";
import { MobileCta } from "@/components/marketing/mobile-cta";
import { RoleTabs } from "@/components/marketing/role-tabs";
import { Section, SectionHeading } from "@/components/marketing/section";
import { Steps } from "@/components/marketing/steps";

export const Route = createFileRoute("/(marketing)/_marketing/")({
  head: () => ({
    meta: [{ title: SITE.title }, { name: "description", content: SITE.description }],
  }),
  component: LandingPage,
});

const proof = [
  ["Instant", "messages arrive in real time"],
  ["Searchable", "every message, any time"],
  ["Private", "by default"],
  ["Threaded", "decisions stay in context"],
] as const;

const outcomes = [
  {
    icon: Gauge,
    title: "Decisions don't wait",
    description:
      "Messages reach your team the moment you send them. No refreshing, no “did you see my message?”.",
  },
  {
    icon: MessagesSquare,
    title: "Nothing gets lost in the scroll",
    description:
      "Every decision lives in a thread you can find weeks later, not buried under hundreds of unread messages.",
  },
  {
    icon: Users,
    title: "Everyone stays on the same page",
    description:
      "See who's online and what's changed since you last looked, so nobody has to ask for a recap.",
  },
];

const steps = [
  {
    title: "Create your workspace",
    description: "Sign up and set up your team's space in seconds.",
  },
  {
    title: "Invite your team",
    description: "Organize conversations into channels for projects, clients, or departments.",
  },
  {
    title: "Talk, decide, find",
    description:
      "Keep decisions in threads and search your full history whenever you need an answer.",
  },
];

const roles = [
  {
    id: "marketing-sales",
    label: "Marketing & sales",
    icon: <Megaphone aria-hidden />,
    title: "Keep campaigns and clients moving",
    description:
      "Share updates, agree on launch dates, and keep every client conversation easy to pick back up.",
    points: [
      "Agree on launch dates in a decision thread",
      "Give every client or campaign its own channel",
      "Find any past message with search",
    ],
  },
  {
    id: "operations-product",
    label: "Operations & product",
    icon: <Briefcase aria-hidden />,
    title: "Stay on top of what changed",
    description:
      "See who's online, catch up on what you missed, and surface decisions instead of screenshotting old chats.",
    points: [
      "See who's online at a glance",
      "Catch up on unread channels in one place",
      "Pin decisions so they're easy to find again",
    ],
  },
  {
    id: "leadership",
    label: "Founders & leadership",
    icon: <Search aria-hidden />,
    title: "Find the answer, not the thread",
    description:
      "Search the full history across every channel. The answer exists, and now you can find it.",
    points: [
      "Search the full history across every channel",
      "Review decisions without reading every message",
      "Choose who can see what",
    ],
  },
];

const security = [
  {
    icon: Lock,
    title: "Isolated workspaces",
    description: "Each team's conversations are kept separate from everyone else's.",
  },
  {
    icon: KeyRound,
    title: "Granular access",
    description: "Choose who can see and do what, channel by channel.",
  },
  {
    icon: ScrollText,
    title: "Audit trail",
    description: "A record of activity your IT team will actually approve of.",
  },
];

const faqs = [
  {
    q: "Is Katha really free?",
    a: "Yes. Katha is free for teams during early access, and you don't need a credit card to start.",
  },
  {
    q: "How long does setup take?",
    a: "You can create a workspace in seconds. There's no setup call and nothing to install to get started.",
  },
  {
    q: "Who can see our conversations?",
    a: "Each workspace is isolated from others, and access is controlled by the people who manage your workspace.",
  },
  {
    q: "Can I try it before inviting my team?",
    a: "Yes. Create a workspace and explore on your own first, then invite your team when you're ready.",
  },
];

function LandingPage() {
  return (
    <>
      {/* Hero */}
      <section id="hero" aria-labelledby="hero-title" className="scroll-mt-20">
        <div className="mx-auto flex max-w-6xl flex-col items-center px-4 py-16 text-center sm:py-24">
          <Badge variant="secondary" className="mb-6 h-7 gap-2 px-3 text-xs">
            <span
              aria-hidden
              className="size-2 rounded-full bg-presence-online motion-safe:animate-pulse"
            />
            Team chat · Free during early access
          </Badge>
          <h1
            id="hero-title"
            className="max-w-3xl text-4xl font-bold tracking-tight text-balance sm:text-6xl"
          >
            Team chat where decisions don&apos;t get lost.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-pretty text-muted-foreground">
            Katha keeps every conversation and decision in one place: instant to send, easy to find,
            and private by default.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button nativeButton={false} size="lg" render={<Link to="/sign-up" />}>
              Create free workspace <ArrowRight aria-hidden data-icon="inline-end" />
            </Button>
            <Button
              nativeButton={false}
              variant="outline"
              size="lg"
              render={<a href="#app-preview" />}
            >
              Try the live demo
            </Button>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">No credit card. Set up in seconds.</p>

          <dl className="mt-12 grid w-full max-w-4xl grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-4">
            {proof.map(([term, description]) => (
              <div key={term} className="bg-card px-4 py-4">
                <dt className="text-base font-semibold">{term}</dt>
                <dd className="mt-0.5 text-sm text-muted-foreground">{description}</dd>
              </div>
            ))}
          </dl>

          <div id="app-preview" className="mt-12 w-full scroll-mt-20">
            <p className="mb-4 text-sm font-medium text-muted-foreground">
              Try it: select a channel below
            </p>
            <ChatPreview />
          </div>
        </div>
      </section>

      <Section id="why" tone="muted">
        <SectionHeading
          id="why"
          eyebrow="Why Katha"
          title="Built for teams tired of losing work in chat"
          description="Chat got fast, but decisions still disappear. Katha keeps them easy to find, private, and instant."
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {outcomes.map((outcome) => (
            <FeatureCard key={outcome.title} {...outcome} />
          ))}
        </div>
      </Section>

      <Section id="how">
        <SectionHeading id="how" eyebrow="How it works" title="Up and running in three steps" />
        <Steps steps={steps} />
      </Section>

      <Section id="teams" tone="muted">
        <SectionHeading
          id="teams"
          eyebrow="Who it's for"
          title="One workspace, every role covered"
        />
        <RoleTabs roles={roles} />
      </Section>

      <Section id="security" innerClassName="grid gap-10 lg:grid-cols-3 lg:items-start">
        <SectionHeading
          id="security"
          eyebrow="Security"
          title="Your workspace, your rules"
          description="Keep company conversations private and under your control."
          className="mb-0"
        />
        <ul className="divide-y rounded-xl border bg-card lg:col-span-2">
          {security.map(({ icon: Icon, title, description }) => (
            <li key={title} className="flex items-start gap-4 p-6">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Icon className="size-5" aria-hidden />
              </span>
              <div>
                <h3 className="mb-1 text-base font-semibold">{title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="faq" tone="muted" width="narrow">
        <SectionHeading id="faq" align="center" eyebrow="FAQ" title="Questions, answered" />
        <div className="divide-y rounded-xl border bg-card">
          {faqs.map((faq) => (
            <details key={faq.q} className="group">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-6 py-4 text-base font-medium focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none [&::-webkit-details-marker]:hidden">
                {faq.q}
                <span
                  aria-hidden
                  className="text-xl text-muted-foreground transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="px-6 pb-5 text-sm leading-relaxed text-muted-foreground">{faq.a}</p>
            </details>
          ))}
        </div>
      </Section>

      {/* Final CTA — honest by construction: no email-capture form, because no
          backend exists to receive it yet. The buttons go to the real sign-up
          route the moment auth ships; a fake form would never become real. */}
      <Section id="get-started" width="narrow">
        <div className="rounded-2xl bg-transparent px-6 py-12 text-center">
          <h2 className="text-2xl font-bold tracking-tight text-balance sm:text-3xl">
            Give your team a better place to talk.
          </h2>
          <p className="mx-auto mt-3 max-w-md text-pretty text-muted-foreground">
            Create your workspace in seconds. No credit card and no setup call.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button nativeButton={false} size="lg" render={<Link to="/sign-up" />}>
              Create free workspace <ArrowRight aria-hidden data-icon="inline-end" />
            </Button>
          </div>
        </div>
      </Section>

      <MobileCta />
    </>
  );
}
