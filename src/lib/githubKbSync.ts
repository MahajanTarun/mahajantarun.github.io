import type { TarunKnowledgeBase } from "@/types/kb";

const OWNER = "MahajanTarun";
const REPO = "mahajantarun.github.io";
const KB_PATH = "public/kb/tarun-kb.json";
const BRANCH = "master";

export interface GitHubAuthResult {
  valid: boolean;
  login?: string;
  avatarUrl?: string;
  error?: string;
}

export async function verifyOwnerToken(token: string): Promise<GitHubAuthResult> {
  const trimmed = token.trim();
  if (!trimmed) {
    return { valid: false, error: "Please enter a GitHub Personal Access Token." };
  }

  try {
    const userRes = await fetch("https://api.github.com/user", {
      headers: {
        Authorization: `Bearer ${trimmed}`,
        Accept: "application/vnd.github+json",
      },
    });

    if (!userRes.ok) {
      return {
        valid: false,
        error: `GitHub authentication failed (${userRes.status}). Check your token.`,
      };
    }

    const userData = (await userRes.json()) as { login?: string; avatar_url?: string };
    if (!userData.login || userData.login.toLowerCase() !== OWNER.toLowerCase()) {
      return {
        valid: false,
        error: `Access denied: token belongs to "${userData.login ?? "unknown"}", not "${OWNER}".`,
      };
    }

    const repoRes = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}`, {
      headers: {
        Authorization: `Bearer ${trimmed}`,
        Accept: "application/vnd.github+json",
      },
    });

    if (!repoRes.ok) {
      return {
        valid: false,
        error: `Could not verify repository access (${repoRes.status}).`,
      };
    }

    const repoData = (await repoRes.json()) as { permissions?: { push?: boolean } };
    if (!repoData.permissions?.push) {
      return {
        valid: false,
        error: "Token does not have write (Contents: Read & Write) permission on mahajantarun.github.io.",
      };
    }

    return {
      valid: true,
      login: userData.login,
      avatarUrl: userData.avatar_url,
    };
  } catch (err) {
    return {
      valid: false,
      error: err instanceof Error ? err.message : "Network error verifying GitHub token.",
    };
  }
}

function utf8ToBase64(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export async function publishKbToGitHub(
  token: string,
  kb: TarunKnowledgeBase,
  commitMessage = "chore(kb): update Tarun Knowledge Base"
): Promise<{ ok: boolean; commitUrl?: string; error?: string }> {
  const trimmed = token.trim();
  const apiUrl = `https://api.github.com/repos/${OWNER}/${REPO}/contents/${KB_PATH}`;

  try {
    // 1. Fetch current file SHA if it exists
    let sha: string | undefined;
    const getRes = await fetch(`${apiUrl}?ref=${BRANCH}`, {
      headers: {
        Authorization: `Bearer ${trimmed}`,
        Accept: "application/vnd.github+json",
      },
    });
    if (getRes.ok) {
      const existing = (await getRes.json()) as { sha?: string };
      sha = existing.sha;
    }

    // 2. Update lastUpdated and commit
    const updatedKb: TarunKnowledgeBase = {
      ...kb,
      lastUpdated: new Date().toISOString().slice(0, 10),
    };
    const content = utf8ToBase64(JSON.stringify(updatedKb, null, 2) + "\n");

    const putRes = await fetch(apiUrl, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${trimmed}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: commitMessage,
        content,
        branch: BRANCH,
        ...(sha ? { sha } : {}),
      }),
    });

    if (!putRes.ok) {
      const errBody = await putRes.text();
      return {
        ok: false,
        error: `GitHub commit failed (${putRes.status}): ${errBody}`,
      };
    }

    const result = (await putRes.json()) as { commit?: { html_url?: string } };
    return {
      ok: true,
      commitUrl: result.commit?.html_url,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to publish KB to GitHub.",
    };
  }
}
