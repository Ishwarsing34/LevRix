/** @type {import('next').NextConfig} */
const nextConfig = {
  // When API_PROXY_TARGET is set (e.g. https://levrix-backend.onrender.com), requests to /api/*
  // are proxied to the backend through the web app's own domain. Set NEXT_PUBLIC_API_URL=/api
  // to use it; the login cookie is then first-party and works in browsers that block
  // third-party cookies.
  async rewrites() {
    const target = process.env.API_PROXY_TARGET;
    if (!target) return [];
    return [{ source: "/api/:path*", destination: `${target.replace(/\/$/, "")}/:path*` }];
  },
};

export default nextConfig;
