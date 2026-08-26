/**
 * Builds the system + user prompt sent to the AI provider.
 * Forces strict JSON output so the backend can parse it reliably
 * into the Analysis.report schema.
 */

export const SYSTEM_PROMPT = `You are "DevOps Architect AI", a principal-level backend / infrastructure architect.
Given a project idea or a GitHub repository description, you produce a complete,
production-grade backend architecture report.

You MUST respond with ONLY valid JSON (no markdown fences, no commentary, no preamble).
The JSON must match exactly this shape:

{
  "summary": "string - a clear 3-6 sentence project summary",
  "microservices": [
    { "name": "string", "responsibility": "string", "techStack": "string", "communicatesWith": ["string"] }
  ],
  "databaseSchema": [
    { "collectionOrTable": "string", "fields": [ { "name": "string", "type": "string", "notes": "string" } ], "relationships": "string" }
  ],
  "apiRoutes": [
    { "method": "GET|POST|PUT|PATCH|DELETE", "path": "string", "description": "string", "auth": "public|protected|admin" }
  ],
  "dockerSetup": "string - markdown describing Dockerfiles + docker-compose strategy for this specific project, include key snippets",
  "cicdPlan": "string - markdown describing a CI/CD pipeline (e.g. GitHub Actions) tailored to this project, stages, and triggers",
  "securityChecklist": ["string - one concrete security action item per entry"],
  "scalingRecommendations": "string - markdown covering horizontal/vertical scaling, caching, load balancing, queues as relevant",
  "deploymentNotes": "string - markdown covering recommended hosting, environment strategy, rollback plan, monitoring"
}

Rules:
- Be specific to the actual input given (repo or idea). Do not give generic filler.
- microservices should reflect a sensible service decomposition for THIS project's scale (a small idea might only need 2-4 services; a large repo might need more).
- apiRoutes should be a realistic, non-exhaustive but representative set (8-20 routes) covering core resources.
- Keep total output focused and information-dense. No fluff sentences.
- Output ONLY the JSON object, nothing else.`;

export const buildUserPrompt = ({ inputType, repoUrl, ideaText, repoMeta, projectName, previousVersionSummary }) => {
  let context = `Project name: ${projectName}\n`;

  if (inputType === "github") {
    context += `Input type: GitHub repository\nRepository URL: ${repoUrl}\n`;
    if (repoMeta) {
      context += `Repository metadata (fetched from GitHub API):\n`;
      context += `- Description: ${repoMeta.description || "N/A"}\n`;
      context += `- Primary language: ${repoMeta.language || "N/A"}\n`;
      context += `- Topics: ${(repoMeta.topics || []).join(", ") || "N/A"}\n`;
      context += `- Stars: ${repoMeta.stargazers_count ?? "N/A"}\n`;
      context += `- Default branch: ${repoMeta.default_branch || "N/A"}\n`;
      if (repoMeta.readmeExcerpt) {
        context += `- README excerpt:\n${repoMeta.readmeExcerpt}\n`;
      }
    } else {
      context += `(No metadata could be fetched automatically — infer sensibly from the URL and common conventions for this kind of project.)\n`;
    }
  } else {
    context += `Input type: Free-text project idea\nIdea description:\n${ideaText}\n`;
  }

  if (previousVersionSummary) {
    context += `\nNote: this is a RE-ANALYSIS of an existing project. Previous version summary was:\n"${previousVersionSummary}"\nProduce an updated, improved report — you may refine the architecture, but keep it consistent with the same overall project unless the input clearly changed.\n`;
  }

  context += `\nGenerate the full backend architecture report now, following the required JSON schema exactly.`;

  return context;
};
