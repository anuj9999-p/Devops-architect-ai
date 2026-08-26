import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ChevronLeft, History } from "lucide-react";
import { getAnalysisVersion, getAnalysisHistory } from "../lib/api";
import AnalysisReport from "../components/AnalysisReport";
import Loader from "../components/Loader";

export default function AnalysisPage() {
  const { id, version } = useParams();
  const [analysis, setAnalysis] = useState(null);
  const [allVersions, setAllVersions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const [versionData, historyData] = await Promise.all([
          getAnalysisVersion(id, version),
          getAnalysisHistory(id),
        ]);
        if (!cancelled) {
          setAnalysis(versionData.analysis);
          setAllVersions(historyData.analyses || []);
        }
      } catch (err) {
        if (!cancelled) setError(err.response?.data?.message || "Failed to load analysis");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id, version]);

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Loader label="Loading report..." />
      </div>
    );
  }

  if (error) {
    return <div className="mx-auto max-w-2xl px-6 py-12 text-sm text-red-400">{error}</div>;
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <Link to={`/projects/${id}`} className="flex items-center gap-1 font-mono text-xs text-blueprint-muted hover:text-cyan-accent">
          <ChevronLeft size={14} /> Back to project
        </Link>

        {allVersions.length > 1 && (
          <div className="flex items-center gap-2">
            <History size={14} className="text-blueprint-muted" />
            <select
              value={version}
              onChange={(e) => (window.location.href = `/projects/${id}/analysis/${e.target.value}`)}
              className="focus-ring rounded-md border border-blueprint-border bg-blueprint-700/40 px-2 py-1 font-mono text-xs text-blueprint-text"
            >
              {allVersions.map((a) => (
                <option key={a.version} value={a.version}>
                  Version {a.version} — {new Date(a.createdAt).toLocaleDateString()}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="mb-8">
        <p className="label-eyebrow mb-2">architecture report · v{analysis.version}</p>
        <h1 className="font-display text-2xl font-bold text-blueprint-text">Analysis results</h1>
        {analysis.aiModel && (
          <p className="mt-1 font-mono text-xs text-blueprint-muted">generated with {analysis.aiModel}</p>
        )}
      </div>

      {analysis.status === "failed" && (
        <div className="card mb-6 border-red-500/30 bg-red-500/5 p-4 text-sm text-red-400">
          Analysis failed: {analysis.errorMessage}
        </div>
      )}

      {analysis.status === "completed" && <AnalysisReport report={analysis.report} />}
    </main>
  );
}
