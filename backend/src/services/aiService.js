import axios from "axios";
import { SYSTEM_PROMPT, buildUserPrompt } from "../utils/promptBuilder.js";

/**
 * Strips markdown code fences if the model wraps its JSON in them
 * despite instructions, then parses.
 */
const safeParseJSON = (raw) => {
  let text = raw.trim();
  text = text.replace(/^```(json)?/i, "").replace(/```$/, "").trim();

  // In case the model adds any stray preamble, grab the outermost {...}
  const firstBrace = text.indexOf("{");
  const lastBrace = text.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace !== -1) {
    text = text.slice(firstBrace, lastBrace + 1);
  }

  return JSON.parse(text);
};

const callAnthropic = async (userPrompt) => {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY is not configured on the server");

  const model = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6";

  const { data } = await axios.post(
    "https://api.anthropic.com/v1/messages",
    {
      model,
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: userPrompt }],
    },
    {
      headers: {
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      timeout: 60000,
    }
  );

  const text = data.content?.map((block) => block.text || "").join("\n") || "";
  return { text, model };
};

const callOpenAI = async (userPrompt) => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY is not configured on the server");

  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

  const { data } = await axios.post(
    "https://api.openai.com/v1/chat/completions",
    {
      model,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.4,
      response_format: { type: "json_object" },
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "content-type": "application/json",
      },
      timeout: 60000,
    }
  );

  const text = data.choices?.[0]?.message?.content || "";
  return { text, model };
};

/**
 * Main entry point used by the analysis controller.
 * Returns { report, rawModelOutput, aiModel }
 */
export const generateArchitectureReport = async ({
  inputType,
  repoUrl,
  ideaText,
  repoMeta,
  projectName,
  previousVersionSummary,
}) => {
  const provider = (process.env.AI_PROVIDER || "anthropic").toLowerCase();

  const userPrompt = buildUserPrompt({
    inputType,
    repoUrl,
    ideaText,
    repoMeta,
    projectName,
    previousVersionSummary,
  });

  const { text, model } = provider === "openai" ? await callOpenAI(userPrompt) : await callAnthropic(userPrompt);

  let parsed;
  try {
    parsed = safeParseJSON(text);
  } catch (err) {
    const parseErr = new Error("AI response could not be parsed as valid JSON. Try again.");
    parseErr.statusCode = 502;
    parseErr.rawOutput = text;
    throw parseErr;
  }

  return {
    report: {
      summary: parsed.summary || "",
      microservices: parsed.microservices || [],
      databaseSchema: parsed.databaseSchema || [],
      apiRoutes: parsed.apiRoutes || [],
      dockerSetup: parsed.dockerSetup || "",
      cicdPlan: parsed.cicdPlan || "",
      securityChecklist: parsed.securityChecklist || [],
      scalingRecommendations: parsed.scalingRecommendations || "",
      deploymentNotes: parsed.deploymentNotes || "",
    },
    rawModelOutput: text,
    aiModel: model,
  };
};
