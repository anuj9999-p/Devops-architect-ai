import { Link } from "react-router-dom";
import { GitBranch, Lightbulb, ChevronRight, History } from "lucide-react";

export default function ProjectCard({ project }) {
  const Icon = project.inputType === "github" ? GitBranch : Lightbulb;

  return (
    <Link
      to={`/projects/${project._id}`}
      className="card group flex flex-col justify-between p-5 transition hover:border-cyan-accent/50 hover:shadow-glow"
    >
      <div>
        <div className="mb-3 flex items-center justify-between">
          <span className="flex items-center gap-1.5 rounded-full border border-blueprint-border bg-blueprint-700/50 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-blueprint-muted">
            <Icon size={12} />
            {project.inputType}
          </span>
          {project.latestVersion > 0 && (
            <span className="flex items-center gap-1 font-mono text-[10px] text-cyan-accent">
              <History size={12} />
              v{project.latestVersion}
            </span>
          )}
        </div>
        <h3 className="font-display text-base font-semibold text-blueprint-text group-hover:text-cyan-accent">
          {project.name}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm text-blueprint-muted">
          {project.description || project.ideaText || project.repoUrl}
        </p>
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-blueprint-border pt-3">
        <span className="font-mono text-xs text-blueprint-muted">
          {new Date(project.createdAt).toLocaleDateString()}
        </span>
        <ChevronRight size={16} className="text-blueprint-muted transition group-hover:translate-x-0.5 group-hover:text-cyan-accent" />
      </div>
    </Link>
  );
}
