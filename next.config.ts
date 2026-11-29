import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  /** Cabeçalhos básicos. Sem CSP estrita: a Oficina corre código do utilizador com `new Function`. */
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
  /** Rotas antigas em PT → novas em EN (links e favoritos antigos continuam a funcionar). */
  async redirects() {
    const moved: [string, string][] = [
      ["/biblioteca", "/library"],
      ["/exercicio/:id", "/exercise/:id"],
      ["/glossario", "/glossary"],
      ["/progresso", "/progress"],
      ["/ajustes", "/settings"],
      ["/vagas", "/jobs"],
      ["/vagas/vaga", "/jobs/job"],
      ["/vagas/entrevista", "/jobs/interview"],
      ["/oficina", "/workshop"],
      ["/oficina/:id", "/workshop/:id"],
    ];
    return moved.map(([source, destination]) => ({ source, destination, permanent: true }));
  },
  partialPrefetching: true,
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
