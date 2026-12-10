import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lesson Markdown is read from disk at request time; make sure it is traced
  // into the server output for the lesson route.
  outputFileTracingIncludes: {
    "/learn/[id]": ["./src/content/learning/**/*.md"],
  },
};

export default nextConfig;
