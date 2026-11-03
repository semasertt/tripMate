import path from "node:path";
import { config as loadEnv } from "dotenv";
import type { NextConfig } from "next";

// Single .env at the monorepo root, shared with packages/db (drizzle-kit).
// Values already set (apps/web/.env*, Vercel env) take precedence.
loadEnv({ path: path.resolve(process.cwd(), "../../.env"), quiet: true });

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // The old signed-in home; My Trips replaced it.
  redirects: async () => [{ source: "/dashboard", destination: "/trips", permanent: false }],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
