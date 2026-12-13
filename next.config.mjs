/** @type {import('next').NextConfig} */
const backend=(process.env.NEXT_PUBLIC_API_BASE_URL || "https://adherence-lens-api.onrender.com/api").replace(/\/+$/,"");
const nextConfig = {
 async rewrites(){return [{source:"/engine/health",destination:backend+"/health"}];},
  // App Router is enabled by default in Next 14 when you use /app,
  // so we don't need experimental.appDir anymore.
};

export default nextConfig;
