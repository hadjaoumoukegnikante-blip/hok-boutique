import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Autorise le test en mode dev depuis un téléphone du réseau local (ex. http://172.20.10.2:3000).
  // Sans cela, Next.js bloque les scripts : la page s'affiche mais aucun bouton ne réagit.
  allowedDevOrigins: ["172.20.10.*", "192.168.*.*", "10.*.*.*", "192.0.2.*", "*.local"],
  // L'univers Bijoux est devenu Accessoires : les anciens liens restent valables
  async redirects() {
    return [{ source: "/bijoux", destination: "/accessoires", permanent: true }];
  },
};

export default nextConfig;
