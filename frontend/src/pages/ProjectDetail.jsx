import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { GitBranch, Lightbulb, Sparkles, Trash2, ExternalLink, Clock } from "lucide-react";
import { getProject, runAnalysis, deleteProject } from "../lib/api";
import Loader from "../components/Loader";

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getProject(id);
      setProject(data.project);
      setAnalyses(data.analyses || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load project");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleRunAnalysis = async () => {
    setRunning(true);
    setError("");
    try {
      const { analysis } = await runAnalysis(id);
      navigate(`/projects/${id}/analysis/${analysis.version}`);
    } catch (err) {
      setError(err.response?.data?.message || "Analysis failed. Check your AI provider key on the backend.");
    } finally {
      setRunning(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Delete this project and all of its analysis history? This cannot be undone.")) return;
    try {
      await deleteProject(id);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete project");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Loader label="Loading project..." />
      </div>
    );
  }

  if (error && !project) {
    return <div className="mx-auto max-w-2xl px-6 py-12 text-sm text-red-400">{error}</div>;
  }

  const Icon = project.inputType === "github" ? GitBranch : Lightbulb;

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="flex items-center gap-1.5 rounded-full border border-blueprint-border bg-blueprint-700/50 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-blueprint-muted w-fit">
            <Icon size={12} />
            {project.inputType}
          </span>
          <h1 className="mt-3 font-display text-2xl font-bold text-blueprint-text">{project.name}</h1>
          {project.description && <p className="mt-1 text-sm text-blueprint-muted">{project.description}</p>}
          {project.inputType === "github" ? (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-flex items-center gap-1 font-mono text-xs text-cyan-accent hover:underline"
            >
              {project.repoUrl} <ExternalLink size={12} />
            </a>
          ) : (
            <p className="mt-2 max-w-xl font-mono text-xs text-blueprint-muted">{project.ideaText}</p>
          )}
        </div>
        <button onClick={handleDelete} className="btn-secondary text-xs !text-red-400 hover:!border-red-400/50">
          <Trash2 size={14} /> Delete
        </button>
      </div>

      <div className="card flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <p className="font-display text-sm font-semibold text-blueprint-text">Run architecture analysis</p>
          <p className="mt-1 text-xs text-blueprint-muted">
            Generates a new versioned report. Previous versions are always kept.
          </p>
        </div>
        <button onClick={handleRunAnalysis} disabled={running} className="btn-primary text-sm">
          <Sparkles size={16} /> {running ? "Analyzing..." : "Run analysis"}
        </button>
      </div>

      {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

      <div className="mt-10">
        <div className="mb-4 flex items-center gap-3">
          <span className="h-px flex-1 bg-blueprint-border" />
          <span className="label-eyebrow">version history</span>
          <span className="h-px flex-1 bg-blueprint-border" />
        </div>

        {analyses.length === 0 ? (
          <div className="card flex flex-col items-center gap-2 py-12 text-center">
            <Clock className="text-blueprint-muted" size={24} />
            <p className="text-sm text-blueprint-muted">No analysis yet — run one above to get started.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {analyses.map((a) => (
              <li key={a._id}>
                <Link
                  to={`/projects/${id}/analysis/${a.version}`}
                  className="card flex items-center justify-between p-4 transition hover:border-cyan-accent/40"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-semibold text-cyan-accent">v{a.version}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide ${
                        a.status === "completed"
                          ? "bg-emerald-500/10 text-emerald-400"
                          : a.status === "failed"
                          ? "bg-red-500/10 text-red-400"
                          : "bg-amber-accent/10 text-amber-accent"
                      }`}
                    >
                      {a.status}
                    </span>
                  </div>
                  <span className="font-mono text-xs text-blueprint-muted">
                    {new Date(a.createdAt).toLocaleString()}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
