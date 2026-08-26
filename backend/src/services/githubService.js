import axios from "axios";

/**
 * Parses owner/repo out of a GitHub URL.
 */
export const parseRepoUrl = (repoUrl) => {
  try {
    const url = new URL(repoUrl);
    if (!url.hostname.includes("github.com")) return null;
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts.length < 2) return null;
    const [owner, repo] = parts;
    return { owner, repo: repo.replace(/\.git$/, "") };
  } catch {
    return null;
  }
};

/**
 * Fetches basic public repo metadata + a README excerpt to give the
 * AI real context about the codebase. Fails gracefully (returns null)
 * if the repo is private, rate-limited, or the URL is invalid — the
 * AI prompt handles that case by inferring from the URL alone.
 */
export const fetchRepoMeta = async (repoUrl) => {
  const parsed = parseRepoUrl(repoUrl);
  if (!parsed) return null;

  const { owner, repo } = parsed;
  const headers = { Accept: "application/vnd.github+json" };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  try {
    const { data: repoData } = await axios.get(`https://api.github.com/repos/${owner}/${repo}`, { headers, timeout: 8000 });

    let readmeExcerpt = "";
    try {
      const { data: readmeData } = await axios.get(`https://api.github.com/repos/${owner}/${repo}/readme`, {
        headers: { ...headers, Accept: "application/vnd.github.raw+json" },
        timeout: 8000,
      });
      readmeExcerpt = String(readmeData).slice(0, 1500);
    } catch {
      // README not found or inaccessible — non-fatal
    }

    return {
      description: repoData.description,
      language: repoData.language,
      topics: repoData.topics,
      stargazers_count: repoData.stargazers_count,
      default_branch: repoData.default_branch,
      readmeExcerpt,
    };
  } catch (err) {
    console.warn(`GitHub metadata fetch failed for ${owner}/${repo}:`, err.message);
    return null;
  }
};
