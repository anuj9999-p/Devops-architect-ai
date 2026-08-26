import { Link } from "react-router-dom";
import { SignedIn, SignedOut } from "@clerk/clerk-react";
import { ArrowRight, GitBranch, Boxes, Database, ShieldCheck, Workflow, Rocket } from "lucide-react";

const FEATURES = [
  { icon: GitBranch, title: "Repo or idea in", desc: "Paste a GitHub URL or describe your idea in plain English." },
  { icon: Boxes, title: "Microservice breakdown", desc: "Sensible service decomposition sized to your project." },
  { icon: Database, title: "Schema & API routes", desc: "Database schema and representative API surface, generated." },
  { icon: Workflow, title: "Docker & CI/CD", desc: "Dockerfiles, docker-compose, and a pipeline plan, tailored." },
  { icon: ShieldCheck, title: "Security checklist", desc: "Concrete, actionable hardening steps for your stack." },
  { icon: Rocket, title: "Scaling & deployment", desc: "Where to host it and how to grow it without a rewrite." },
];

export default function Landing() {
  return (
    <main>
      {/* Hero */}
      <section className="relative overflow-hidden px-6 pt-20 pb-24">
        <div className="mx-auto max-w-4xl text-center">
          <p className="label-eyebrow mb-5">// backend architecture, generated</p>
          <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight text-blueprint-text sm:text-6xl">
            Paste a repo.
            <br />
            Get a <span className="text-cyan-accent">blueprint</span>.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-balance text-base text-blueprint-muted sm:text-lg">
            DevOps Architect AI reads your GitHub repo or project idea and produces a full
            backend architecture report — microservices, schema, API routes, Docker, CI/CD,
            security, and a scaling plan — versioned every time you re-run it.
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <SignedIn>
              <Link to="/projects/new" className="btn-primary text-sm">
                Analyze a project <ArrowRight size={16} />
              </Link>
            </SignedIn>
            <SignedOut>
              <Link to="/sign-up" className="btn-primary text-sm">
                Start free <ArrowRight size={16} />
              </Link>
              <Link to="/sign-in" className="btn-secondary text-sm">
                Sign in
              </Link>
            </SignedOut>
          </div>
        </div>

        {/* schematic decoration */}
        <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-full opacity-40">
          <div className="mx-auto h-full max-w-5xl border-x border-dashed border-blueprint-border" />
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="mb-10 flex items-center gap-3">
          <span className="h-px flex-1 bg-blueprint-border" />
          <span className="label-eyebrow">what you get</span>
          <span className="h-px flex-1 bg-blueprint-border" />
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card p-6 transition hover:border-cyan-accent/40">
              <Icon className="mb-4 text-cyan-accent" size={22} strokeWidth={1.75} />
              <h3 className="font-display text-sm font-semibold text-blueprint-text">{title}</h3>
              <p className="mt-2 text-sm text-blueprint-muted">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* how it works */}
      <section className="mx-auto max-w-4xl px-6 pb-28">
        <div className="mb-10 flex items-center gap-3">
          <span className="h-px flex-1 bg-blueprint-border" />
          <span className="label-eyebrow">how it works</span>
          <span className="h-px flex-1 bg-blueprint-border" />
        </div>
        <ol className="space-y-4 font-mono text-sm text-blueprint-muted">
          <li className="card flex gap-4 p-4">
            <span className="text-cyan-accent">01</span> Sign in and create a project — paste a repo URL or write your idea.
          </li>
          <li className="card flex gap-4 p-4">
            <span className="text-cyan-accent">02</span> Run analysis — the backend calls the AI service, never your browser.
          </li>
          <li className="card flex gap-4 p-4">
            <span className="text-cyan-accent">03</span> Read the report, then re-run anytime — every run is saved as a new version.
          </li>
        </ol>
      </section>
    </main>
  );
}
