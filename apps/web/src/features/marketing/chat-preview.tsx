import { GenericAvatar } from "@katha/ui/components/generic-avatar";
import { Badge } from "@katha/ui/components/shadcn-ui/badge";
import { Button } from "@katha/ui/components/shadcn-ui/button";
import { Input } from "@katha/ui/components/shadcn-ui/input";
import { Label } from "@katha/ui/components/shadcn-ui/label";
import { cn } from "@katha/ui/lib/utils";
import { Hash, Pin, Plus, Search, SendHorizonal } from "lucide-react";
import { useState } from "react";

// Interactive workspace preview — honest by construction: labeled as a
// preview, channel switching and the composer genuinely work (locally),
// nothing pretends to reach a backend. Static content demonstrates the
// product's core loop: decisions surface in threads, presence is visible,
// history is searchable.

type Reaction = { emoji: string; count: number };
type PreviewMessage = {
  id: number;
  author: string;
  time: string;
  text: string;
  reactions?: Reaction[];
};
type Channel = {
  id: string;
  name: string;
  topic: string;
  unread?: number;
  typing?: string;
  messages: PreviewMessage[];
  decision: { question: string; replies: { author: string; text: string }[] };
};

const TEAM = [
  { name: "Priya S", online: true },
  { name: "Daniel R", online: true },
  { name: "Karan T", online: false },
] as const;

const CHANNELS: [Channel, ...Channel[]] = [
  {
    id: "marketing",
    name: "marketing",
    topic: "Spring campaign planning",
    typing: "Meera K",
    messages: [
      {
        id: 1,
        author: "Priya S",
        time: "10:42 AM",
        text: "Final campaign visuals are uploaded. Can we lock the launch date?",
        reactions: [{ emoji: "👍", count: 4 }],
      },
      {
        id: 2,
        author: "Daniel R",
        time: "10:44 AM",
        text: "Approved. We launch Thursday at 9 AM.",
        reactions: [
          { emoji: "✅", count: 3 },
          { emoji: "🚀", count: 2 },
        ],
      },
      {
        id: 3,
        author: "Meera K",
        time: "10:45 AM",
        text: "Great, I'll schedule the emails and social posts now.",
      },
    ],
    decision: {
      question: "Launch the spring campaign on Thursday?",
      replies: [
        { author: "Daniel R", text: "Approved. Let's go with Thursday." },
        { author: "Meera K", text: "Emails are scheduled." },
      ],
    },
  },
  {
    id: "sales",
    name: "sales",
    topic: "Pipeline and client updates",
    unread: 2,
    messages: [
      {
        id: 1,
        author: "Karan T",
        time: "09:15 AM",
        text: "Acme renewed — decision and terms are in the thread for anyone who needs them.",
        reactions: [{ emoji: "🎉", count: 5 }],
      },
      {
        id: 2,
        author: "Priya S",
        time: "09:18 AM",
        text: "Huge. I can find the pricing discussion later with search, right?",
      },
      {
        id: 3,
        author: "Karan T",
        time: "09:19 AM",
        text: "Yes — everything is searchable, even months later.",
      },
    ],
    decision: {
      question: "Offer Acme the annual plan at the renewal rate?",
      replies: [{ author: "Karan T", text: "Signed. Terms in the thread." }],
    },
  },
  {
    id: "general",
    name: "general",
    topic: "Workspace-wide conversation",
    messages: [
      {
        id: 1,
        author: "Daniel R",
        time: "08:02 AM",
        text: "Morning all — ship week. Threads for decisions, channels for everything else.",
      },
      {
        id: 2,
        author: "Meera K",
        time: "08:10 AM",
        text: "Onboarding docs are pinned for the two new joiners. Welcome!",
        reactions: [{ emoji: "💜", count: 6 }],
      },
    ],
    decision: {
      question: "Move the weekly sync to async thread updates?",
      replies: [{ author: "Daniel R", text: "Trying it for two weeks." }],
    },
  },
];

const DIRECT_MESSAGES = ["Priya S", "Daniel R"];

export function ChatPreview() {
  const [activeId, setActiveId] = useState(CHANNELS[0].id);
  const [echoes, setEchoes] = useState<Record<string, PreviewMessage[]>>({});
  const [input, setInput] = useState("");

  const active = CHANNELS.find((c) => c.id === activeId) ?? CHANNELS[0];
  const messages = [...active.messages, ...(echoes[active.id] ?? [])];

  function send(event: React.FormEvent) {
    event.preventDefault();
    const text = input.trim();
    if (!text) return;
    const echo: PreviewMessage = { id: Date.now(), author: "You", time: "now", text };
    setEchoes((current) => ({ ...current, [active.id]: [...(current[active.id] ?? []), echo] }));
    setInput("");
  }

  return (
    <div className="overflow-hidden rounded-xl border bg-card text-left shadow-sm">
      {/* Window chrome */}
      <div className="flex items-center gap-2 border-b bg-muted/40 px-3 py-2">
        <span className="flex gap-1.5" aria-hidden>
          <span className="size-2.5 rounded-full bg-muted-foreground/30" />
          <span className="size-2.5 rounded-full bg-muted-foreground/30" />
          <span className="size-2.5 rounded-full bg-muted-foreground/30" />
        </span>
        <span className="text-xs text-muted-foreground">Acme Corp workspace</span>
        <span className="ml-auto text-xs text-muted-foreground">Interactive preview</span>
      </div>

      <div className="flex">
        {/* Workspace rail */}
        <div className="hidden flex-col items-center gap-2 border-r px-2 py-3 md:flex" aria-hidden>
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-xs font-semibold text-primary-foreground">
            A
          </span>
          <span className="flex size-8 items-center justify-center rounded-lg bg-muted text-xs font-medium text-muted-foreground">
            W2
          </span>
          <span className="flex size-8 items-center justify-center rounded-lg text-muted-foreground">
            <Plus className="size-4" />
          </span>
        </div>

        {/* Channel sidebar */}
        <div className="hidden w-52 shrink-0 flex-col border-r sm:flex">
          <div className="border-b p-3">
            <p className="mb-2 flex items-center gap-2 text-sm font-medium">
              <span className="flex size-5 items-center justify-center rounded bg-primary text-[10px] font-semibold text-primary-foreground">
                A
              </span>
              Acme Corp
            </p>
            <p className="flex items-center gap-1.5 rounded-md border bg-background px-2 py-1.5 text-xs text-muted-foreground">
              <Search className="size-3" aria-hidden /> Search messages
            </p>
          </div>
          <div className="flex-1 overflow-y-auto p-2">
            <p className="mt-1 mb-1.5 px-1 text-xs font-medium text-muted-foreground">Channels</p>
            <ul className="flex flex-col gap-0.5">
              {CHANNELS.map((channel) => (
                <li key={channel.id}>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setActiveId(channel.id)}
                    aria-pressed={channel.id === activeId}
                    className={cn(
                      "h-auto w-full justify-start gap-1.5 px-2 py-1.5 font-normal",
                      channel.id === activeId
                        ? "bg-primary/10 font-medium text-foreground hover:bg-primary/10"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <Hash className="size-3.5 shrink-0" aria-hidden />
                    {channel.name}
                    {channel.unread ? (
                      <Badge className="ml-auto h-4 min-w-4 rounded-full px-1 text-[10px] font-semibold">
                        {channel.unread}
                      </Badge>
                    ) : null}
                  </Button>
                </li>
              ))}
            </ul>
            <p className="mt-4 mb-1.5 px-1 text-xs font-medium text-muted-foreground">
              Direct messages
            </p>
            <ul className="flex flex-col gap-1 px-1 text-sm">
              {DIRECT_MESSAGES.map((name) => (
                <li key={name} className="flex items-center gap-2 text-muted-foreground">
                  <span
                    aria-hidden
                    className="inline-block size-2 rounded-full bg-presence-online"
                  />
                  {name}
                </li>
              ))}
            </ul>
          </div>
          <div className="border-t p-2">
            <GenericAvatar name="Priya S" className="size-7" />
          </div>
        </div>

        {/* Message pane */}
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-center gap-2 border-b px-4 py-2.5">
            <div className="min-w-0">
              <p className="flex items-center gap-1 text-sm font-medium">
                <Hash className="size-3.5 shrink-0" aria-hidden />
                {active.name}
              </p>
              <p className="truncate text-xs text-muted-foreground">{active.topic}</p>
            </div>
            <span className="ml-auto flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-xs text-muted-foreground">
              <Pin className="size-3" aria-hidden /> 3 pinned
            </span>
          </div>

          {/* Channel pills — small screens where the sidebar is hidden */}
          <div className="flex flex-wrap gap-1 border-b px-3 py-2 sm:hidden">
            {CHANNELS.map((channel) => (
              <Button
                key={channel.id}
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setActiveId(channel.id)}
                aria-pressed={channel.id === activeId}
                className={cn(
                  "h-auto px-2 py-1 text-xs font-normal",
                  channel.id === activeId
                    ? "bg-primary/10 font-medium text-foreground hover:bg-primary/10"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                # {channel.name}
              </Button>
            ))}
          </div>

          <div className="flex h-80 flex-col gap-4 overflow-y-auto p-4">
            {messages.map((message) => (
              <article key={message.id} className="flex gap-2.5">
                <GenericAvatar name={message.author} className="size-8 shrink-0" />
                <div className="min-w-0">
                  <p className="flex items-baseline gap-2">
                    <span className="text-sm font-medium">{message.author}</span>
                    <span className="text-xs text-muted-foreground">{message.time}</span>
                  </p>
                  <p className="mt-0.5 text-sm leading-relaxed">{message.text}</p>
                  {message.reactions ? (
                    <span className="mt-1.5 flex gap-1">
                      {message.reactions.map((reaction) => (
                        <span
                          key={reaction.emoji}
                          className="flex items-center gap-1 rounded-full border bg-muted/40 px-1.5 py-0.5 text-xs"
                        >
                          <span aria-hidden>{reaction.emoji}</span>
                          <span className="text-muted-foreground">{reaction.count}</span>
                        </span>
                      ))}
                    </span>
                  ) : null}
                </div>
              </article>
            ))}
          </div>

          {active.typing ? (
            <p className="px-4 pb-1 text-xs text-muted-foreground">{active.typing} is typing…</p>
          ) : null}

          <form onSubmit={send} className="flex items-center gap-2 border-t p-3">
            <Label htmlFor="preview-composer" className="sr-only">
              Try the composer — your message stays in this preview
            </Label>
            <Input
              id="preview-composer"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder={`Message #${active.name}`}
              autoComplete="off"
            />
            <Button type="submit" aria-label="Send preview message" disabled={!input.trim()}>
              Send
              <SendHorizonal className="size-4" aria-hidden />
            </Button>
          </form>
        </div>

        {/* Right panel — decision thread + team presence */}
        <div className="hidden w-64 shrink-0 flex-col divide-y border-l xl:flex">
          <div className="p-4">
            <h3 className="mb-3 text-sm font-medium">Decision thread</h3>
            <div className="rounded-lg border">
              <p className="border-b bg-muted/40 px-3 py-1.5 text-xs text-muted-foreground">
                Pinned decision · {active.decision.replies.length + 2} replies
              </p>
              <p className="px-3 py-2 text-sm font-medium">{active.decision.question}</p>
              <ul className="flex flex-col gap-2 px-3 pb-3">
                {active.decision.replies.map((reply) => (
                  <li key={reply.author} className="flex gap-2">
                    <GenericAvatar name={reply.author} className="size-5 shrink-0" />
                    <div>
                      <p className="text-xs font-medium">{reply.author}</p>
                      <p className="text-xs text-muted-foreground">{reply.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="p-4">
            <h3 className="mb-3 text-sm font-medium">Team</h3>
            <ul className="flex flex-col gap-2">
              {TEAM.map((member) => (
                <li key={member.name} className="flex items-center gap-2 text-sm">
                  <span
                    aria-hidden
                    className={cn(
                      "inline-block size-2 rounded-full",
                      member.online ? "bg-presence-online" : "bg-presence-away",
                    )}
                  />
                  {member.name}
                  <span className="ml-auto text-xs text-muted-foreground">
                    {member.online ? "Online" : "Away"}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
