import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Waves, History, Shield, Tags, Bell, Github, Users } from "lucide-react";

const features = [
  {
    icon: History,
    title: "Full Change History",
    description: "Every task state change is logged. Who changed what, when, and from what to what. Roll back any change.",
  },
  {
    icon: Shield,
    title: "Role-Based Access",
    description: "Granular permissions for every board member. Public & private boards like GitHub projects.",
  },
  {
    icon: Tags,
    title: "Custom Statuses & Tags",
    description: "Not just ToDo/Done. Create any status you want. Tag tasks, filter, and organize your way.",
  },
  {
    icon: Bell,
    title: "Real-time Notifications",
    description: "Get notified via email or WebSocket when tasks change. No premium paywall.",
  },
  {
    icon: Github,
    title: "GitHub Integration",
    description: "Link PRs, auto-close tasks on merge. Built for engineering teams.",
  },
  {
    icon: Users,
    title: "Team-First Design",
    description: "Built for product teams and developers who need flexibility and control.",
  },
];

export default function LandingPage() {
  return (
    <div>
      <section className="relative overflow-hidden border-b">
        <div className="mx-auto max-w-7xl px-4 pb-24 pt-20 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="mb-6 flex items-center justify-center gap-3">
              <Waves className="h-12 w-12 text-primary" />
              <h1 className="text-5xl font-bold tracking-tight sm:text-6xl">
                Taskwave
              </h1>
            </div>
            <p className="mx-auto mt-6 max-w-2xl text-2xl font-semibold italic text-primary">
              "Ride the Wave of Productivity"
            </p>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
              A flexible task tracker with custom statuses, full change history,
              role-based access control, and real-time notifications.
              Built for technical teams who need more than just ToDo / Done.
            </p>
            <div className="mt-10 flex items-center justify-center gap-4">
              <Link href="/boards">
                <Button size="lg">Get Started</Button>
              </Link>
              <Link href="/auth/signin">
                <Button variant="outline" size="lg">Sign In</Button>
              </Link>
            </div>
          </div>
        </div>
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(45%_40%_at_50%_60%,hsl(var(--primary)/0.1),transparent)]" />
      </section>

      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold">Why Taskwave?</h2>
          <p className="mt-4 text-muted-foreground">
            Everything Trello charges for, free. And more.
          </p>
        </div>
        <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="group rounded-lg border bg-card p-6 transition-all hover:shadow-md"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mb-2 text-lg font-semibold">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="border-t">
        <div className="mx-auto max-w-7xl px-4 py-24 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold">Ready to ride the wave?</h2>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            Join teams that have moved beyond rigid task management.
            Taskwave adapts to your workflow, not the other way around.
          </p>
          <div className="mt-8">
            <Link href="/boards">
              <Button size="lg">Get Started Free</Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
