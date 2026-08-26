import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useUser } from "@clerk/clerk-react";
import { Plus, FolderKanban } from "lucide-react";
import { listProjects } from "../lib/api";
import ProjectCard from "../components/ProjectCard";
import Loader from "../components/Loader";

export default function Dashboard() {
  const { user } = useUser();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await listProjects();
        if (!cancelled) setProjects(data.projects || []);
      } catch (err) {
        if (!cancelled) setError(err.response?.data?.message || "Failed to load projects");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="label-eyebrow mb-2">dashboard</p>
          <h1 className="font-display text-2xl font-bold text-blueprint-text">
            Welcome back{user?.firstName ? `, ${user.firstName}` : ""}
          </h1>
          <p className="mt-1 text-sm text-blueprint-muted">Your saved projects and their analysis history.</p>
        </div>
        <Link to="/projects/new" className="btn-primary text-sm">
          <Plus size={16} /> New Project
        </Link>
      </div>

      {loading && (
        <div className="flex justify-center py-24">
          <Loader label="Loading projects..." />
        </div>
      )}

      {!loading && error && (
        <div className="card border-red-500/30 bg-red-500/5 p-4 text-sm text-red-400">{error}</div>
      )}

      {!loading && !error && projects.length === 0 && (
        <div className="card flex flex-col items-center gap-3 py-20 text-center">
          <FolderKanban className="text-blueprint-muted" size={32} />
          <p className="font-display text-sm font-semibold text-blueprint-text">No projects yet</p>
          <p className="max-w-sm text-sm text-blueprint-muted">
            Create your first project from a GitHub repo or a plain-text idea to generate your first architecture report.
          </p>
          <Link to="/projects/new" className="btn-primary mt-2 text-sm">
            <Plus size={16} /> Create a project
          </Link>
        </div>
      )}

      {!loading && !error && projects.length > 0 && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <ProjectCard key={p._id} project={p} />
          ))}
        </div>
      )}
    </main>
  );
}
