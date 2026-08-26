import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { GitBranch, Lightbulb, ArrowRight } from "lucide-react";
import { createProject } from "../lib/api";

export default function NewProject() {
  const navigate = useNavigate();
  const [inputType, setInputType] = useState("github");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [ideaText, setIdeaText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) return setError("Project name is required.");
    if (inputType === "github" && !repoUrl.trim()) return setError("Please paste a GitHub repo URL.");
    if (inputType === "idea" && !ideaText.trim()) return setError("Please describe your project idea.");

    setSubmitting(true);
    try {
      const { project } = await createProject({
        name,
        description,
        inputType,
        repoUrl: inputType === "github" ? repoUrl : undefined,
        ideaText: inputType === "idea" ? ideaText : undefined,
      });
      navigate(`/projects/${project._id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create project.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <p className="label-eyebrow mb-2">new project</p>
      <h1 className="font-display text-2xl font-bold text-blueprint-text">Tell us what to analyze</h1>
      <p className="mt-1 text-sm text-blueprint-muted">
        Paste a public GitHub repo, or describe your project idea in plain English. You can run the AI
        analysis on the next screen.
      </p>

      <form onSubmit={handleSubmit} className="card mt-8 space-y-6 p-6">
        <div>
          <label className="mb-2 block font-mono text-xs uppercase tracking-wide text-blueprint-muted">
            Project name
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Realtime Order Tracker"
            className="focus-ring w-full rounded-lg border border-blueprint-border bg-blueprint-700/40 px-4 py-2.5 text-sm text-blueprint-text placeholder:text-blueprint-muted/60"
          />
        </div>

        <div>
          <label className="mb-2 block font-mono text-xs uppercase tracking-wide text-blueprint-muted">
            Short description <span className="text-blueprint-muted/50">(optional)</span>
          </label>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="One line describing the project"
            className="focus-ring w-full rounded-lg border border-blueprint-border bg-blueprint-700/40 px-4 py-2.5 text-sm text-blueprint-text placeholder:text-blueprint-muted/60"
          />
        </div>

        <div>
          <label className="mb-2 block font-mono text-xs uppercase tracking-wide text-blueprint-muted">Source</label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setInputType("github")}
              className={`flex items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium transition ${
                inputType === "github"
                  ? "border-cyan-accent/60 bg-cyan-accent/10 text-cyan-accent"
                  : "border-blueprint-border text-blueprint-muted hover:border-blueprint-muted"
              }`}
            >
              <GitBranch size={16} /> GitHub repo
            </button>
            <button
              type="button"
              onClick={() => setInputType("idea")}
              className={`flex items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium transition ${
                inputType === "idea"
                  ? "border-cyan-accent/60 bg-cyan-accent/10 text-cyan-accent"
                  : "border-blueprint-border text-blueprint-muted hover:border-blueprint-muted"
              }`}
            >
              <Lightbulb size={16} /> Project idea
            </button>
          </div>
        </div>

        {inputType === "github" ? (
          <div>
            <label className="mb-2 block font-mono text-xs uppercase tracking-wide text-blueprint-muted">
              Repository URL
            </label>
            <input
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              placeholder="https://github.com/owner/repo"
              className="focus-ring w-full rounded-lg border border-blueprint-border bg-blueprint-700/40 px-4 py-2.5 font-mono text-sm text-blueprint-text placeholder:text-blueprint-muted/60"
            />
            <p className="mt-2 text-xs text-blueprint-muted">Public repos work best — we fetch metadata automatically.</p>
          </div>
        ) : (
          <div>
            <label className="mb-2 block font-mono text-xs uppercase tracking-wide text-blueprint-muted">
              Describe your idea
            </label>
            <textarea
              value={ideaText}
              onChange={(e) => setIdeaText(e.target.value)}
              rows={6}
              placeholder="e.g. A marketplace where users can rent tools from each other, with booking, messaging, and payments..."
              className="focus-ring w-full resize-none rounded-lg border border-blueprint-border bg-blueprint-700/40 px-4 py-2.5 text-sm text-blueprint-text placeholder:text-blueprint-muted/60"
            />
          </div>
        )}

        {error && <p className="text-sm text-red-400">{error}</p>}

        <button type="submit" disabled={submitting} className="btn-primary w-full text-sm">
          {submitting ? "Creating..." : "Create project"} <ArrowRight size={16} />
        </button>
      </form>
    </main>
  );
}
