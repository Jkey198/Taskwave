import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Waves,
  History,
  Shield,
  Tags,
  Bell,
  Github,
  Users,
  ArrowRight,
} from "lucide-react";

const features = [
  {
    icon: History,
    title: "Full change history",
    description:
      "Every task change is logged — who changed what, when, and from what to what. Nothing gets lost.",
  },
  {
    icon: Shield,
    title: "Role-based access",
    description:
      "Granular permissions for every board member. Public and private boards, just like GitHub projects.",
  },
  {
    icon: Tags,
    title: "Custom statuses & tags",
    description:
      "Not just To Do / Done. Create any workflow status you want, tag tasks, and organize your way.",
  },
  {
    icon: Bell,
    title: "Real-time notifications",
    description:
      "Get notified the moment tasks change. Stay in sync with your team — no premium paywall.",
  },
  {
    icon: Github,
    title: "GitHub integration",
    description: "Link pull requests and auto-close tasks on merge. Built for engineering teams.",
  },
  {
    icon: Users,
    title: "Team-first design",
    description:
      "Made for product teams and developers who need flexibility and control over their process.",
  },
];

export default function LandingPage() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border bg-wave-glow">
        <div className="mx-auto max-w-5xl px-4 pb-24 pt-24 text-center sm:px-6 lg:px-8">
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-sm text-muted-foreground shadow-sm">
            <Waves className="h-4 w-4 text-primary" />
            Everything Trello charges for, free
          </div>

          <h1 className="mx-auto max-w-3xl text-balance text-5xl font-extrabold tracking-tight text-foreground sm:text-6xl lg:text-7xl">
            Ride the wave of{" "}
            <span className="text-primary">productivity</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-balance text-lg leading-relaxed text-muted-foreground">
            A flexible task tracker with custom statuses, full change history, role-based access,
            and real-time notifications. Built for technical teams who need more than To Do / Done.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/boards">
              <Button size="lg" className="gap-2">
                Get started free <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/auth/signin">
              <Button variant="outline" size="lg">
                Sign in
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-foreground">Why Taskwave?</h2>
          <p className="mt-4 text-muted-foreground">
            The flexibility of a custom workflow with the polish of a modern product.
          </p>
        </div>

        <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="group rounded-xl border border-border bg-card p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-foreground">{title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-border bg-card/50">
        <div className="mx-auto max-w-4xl px-4 py-24 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold tracking-tight text-foreground">
            Ready to ride the wave?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            Join teams that have moved beyond rigid task management. Taskwave adapts to your
            workflow, not the other way around.
          </p>
          <div className="mt-8">
            <Link href="/boards">
              <Button size="lg" className="gap-2">
                Get started free <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
