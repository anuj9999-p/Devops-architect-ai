import { Loader2 } from "lucide-react";

export default function Loader({ label = "Loading..." }) {
  return (
    <div className="flex flex-col items-center gap-3 text-blueprint-muted">
      <Loader2 className="h-6 w-6 animate-spin text-cyan-accent" />
      <span className="font-mono text-sm">{label}</span>
    </div>
  );
}
