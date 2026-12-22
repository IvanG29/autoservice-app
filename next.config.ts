import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ['@prisma/client'], // ◄ Указываем Next.js загружать Prisma снаружи кэша
  devIndicators: false,
};

export default nextConfig;
