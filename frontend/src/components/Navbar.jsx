import { Link, useNavigate } from "react-router-dom";
import { SignedIn, SignedOut, UserButton } from "@clerk/clerk-react";
import { Terminal, LayoutDashboard, Plus } from "lucide-react";

export default function Navbar() {
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 border-b border-blueprint-border bg-blueprint-950/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center gap-2 group">
          <span className="flex h-8 w-8 items-center justify-center rounded-md border border-cyan-accent/40 bg-cyan-accent/10 text-cyan-accent transition group-hover:shadow-glow">
            <Terminal size={16} strokeWidth={2.5} />
          </span>
          <span className="font-display text-sm font-bold tracking-tight text-blueprint-text">
            DevOps<span className="text-cyan-accent">Architect</span>AI
          </span>
        </Link>

        <nav className="flex items-center gap-3">
          <SignedIn>
            <Link
              to="/dashboard"
              className="hidden items-center gap-1.5 rounded-md px-3 py-2 font-mono text-xs text-blueprint-muted transition hover:text-cyan-accent sm:flex"
            >
              <LayoutDashboard size={14} />
              Dashboard
            </Link>
            <Link to="/projects/new" className="btn-primary !py-2 !px-3 text-xs">
              <Plus size={14} />
              New Project
            </Link>
            <UserButton afterSignOutUrl="/" />
          </SignedIn>
          <SignedOut>
            <button onClick={() => navigate("/sign-in")} className="btn-secondary !py-2 !px-3 text-xs">
              Sign In
            </button>
            <button onClick={() => navigate("/sign-up")} className="btn-primary !py-2 !px-3 text-xs">
              Get Started
            </button>
          </SignedOut>
        </nav>
      </div>
    </header>
  );
}
