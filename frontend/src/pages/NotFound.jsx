import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="font-mono text-cyan-accent">404</p>
      <h1 className="font-display text-2xl font-bold text-blueprint-text">Route not found</h1>
      <p className="text-blueprint-muted">That page doesn't exist in this blueprint.</p>
      <Link to="/" className="btn-primary mt-4 text-sm">
        Back home
      </Link>
    </main>
  );
}
