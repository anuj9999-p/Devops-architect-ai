import ReactMarkdown from "react-markdown";
import {
  FileText,
  Boxes,
  Database,
  Route,
  Container,
  Workflow,
  ShieldCheck,
  TrendingUp,
  Rocket,
} from "lucide-react";

const Section = ({ icon: Icon, title, children }) => (
  <section className="card p-6">
    <div className="mb-4 flex items-center gap-2">
      <Icon className="text-cyan-accent" size={18} />
      <h2 className="font-display text-sm font-semibold uppercase tracking-wide text-blueprint-text">{title}</h2>
    </div>
    {children}
  </section>
);

const Prose = ({ text }) => (
  <div className="prose-invert max-w-none text-sm leading-relaxed text-blueprint-muted [&_code]:font-mono [&_code]:text-cyan-accent [&_h3]:text-blueprint-text [&_h3]:font-display [&_strong]:text-blueprint-text">
    <ReactMarkdown>{text || "_Not provided._"}</ReactMarkdown>
  </div>
);

const methodColor = {
  GET: "text-emerald-400 border-emerald-400/30 bg-emerald-400/5",
  POST: "text-cyan-accent border-cyan-accent/30 bg-cyan-accent/5",
  PUT: "text-amber-accent border-amber-accent/30 bg-amber-accent/5",
  PATCH: "text-amber-accent border-amber-accent/30 bg-amber-accent/5",
  DELETE: "text-red-400 border-red-400/30 bg-red-400/5",
};

export default function AnalysisReport({ report }) {
  if (!report) return null;

  return (
    <div className="space-y-6">
      <Section icon={FileText} title="Project Summary">
        <p className="text-sm leading-relaxed text-blueprint-muted">{report.summary}</p>
      </Section>

      <Section icon={Boxes} title="Microservice Breakdown">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {(report.microservices || []).map((s, i) => (
            <div key={i} className="rounded-lg border border-blueprint-border bg-blueprint-700/30 p-4">
              <p className="font-mono text-sm font-semibold text-cyan-accent">{s.name}</p>
              <p className="mt-1 text-xs text-blueprint-muted">{s.responsibility}</p>
              {s.techStack && <p className="mt-2 font-mono text-[11px] text-blueprint-muted/80">stack: {s.techStack}</p>}
              {s.communicatesWith?.length > 0 && (
                <p className="mt-1 font-mono text-[11px] text-blueprint-muted/80">
                  → {s.communicatesWith.join(", ")}
                </p>
              )}
            </div>
          ))}
        </div>
      </Section>

      <Section icon={Database} title="Database Schema">
        <div className="space-y-4">
          {(report.databaseSchema || []).map((t, i) => (
            <div key={i} className="rounded-lg border border-blueprint-border bg-blueprint-700/30 p-4">
              <p className="font-mono text-sm font-semibold text-blueprint-text">{t.collectionOrTable}</p>
              <div className="mt-2 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="text-blueprint-muted/70">
                      <th className="pb-1 pr-4 font-mono font-normal">field</th>
                      <th className="pb-1 pr-4 font-mono font-normal">type</th>
                      <th className="pb-1 font-mono font-normal">notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(t.fields || []).map((f, fi) => (
                      <tr key={fi} className="border-t border-blueprint-border/60">
                        <td className="py-1 pr-4 font-mono text-cyan-accent">{f.name}</td>
                        <td className="py-1 pr-4 font-mono text-blueprint-muted">{f.type}</td>
                        <td className="py-1 text-blueprint-muted">{f.notes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {t.relationships && <p className="mt-2 text-xs text-blueprint-muted">Relationships: {t.relationships}</p>}
            </div>
          ))}
        </div>
      </Section>

      <Section icon={Route} title="API Routes">
        <div className="space-y-2">
          {(report.apiRoutes || []).map((r, i) => (
            <div key={i} className="flex flex-wrap items-center gap-3 rounded-lg border border-blueprint-border bg-blueprint-700/30 p-3">
              <span className={`rounded border px-2 py-0.5 font-mono text-[11px] font-semibold ${methodColor[r.method] || "text-blueprint-muted border-blueprint-border"}`}>
                {r.method}
              </span>
              <span className="font-mono text-xs text-blueprint-text">{r.path}</span>
              <span className="ml-auto rounded-full bg-blueprint-800 px-2 py-0.5 font-mono text-[10px] text-blueprint-muted">
                {r.auth}
              </span>
              <p className="w-full text-xs text-blueprint-muted">{r.description}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section icon={Container} title="Docker Setup">
        <Prose text={report.dockerSetup} />
      </Section>

      <Section icon={Workflow} title="CI/CD Plan">
        <Prose text={report.cicdPlan} />
      </Section>

      <Section icon={ShieldCheck} title="Security Checklist">
        <ul className="space-y-2">
          {(report.securityChecklist || []).map((item, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-blueprint-muted">
              <ShieldCheck size={14} className="mt-0.5 shrink-0 text-cyan-accent" />
              {item}
            </li>
          ))}
        </ul>
      </Section>

      <Section icon={TrendingUp} title="Scaling Recommendations">
        <Prose text={report.scalingRecommendations} />
      </Section>

      <Section icon={Rocket} title="Deployment Notes">
        <Prose text={report.deploymentNotes} />
      </Section>
    </div>
  );
}
