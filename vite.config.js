import { defineConfig } from "vite";

export default defineConfig(() => {
  const repoName = process.env.GITHUB_REPOSITORY?.split("/")[1];
  const base =
    process.env.GITHUB_ACTIONS && repoName ? `/${repoName}/` : "/";

  return { base };
});
