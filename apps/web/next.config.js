/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Production deployments use the same-origin Vercel service rewrite. This
  // prevents a stale NEXT_PUBLIC_API_URL (for example localhost or an old API
  // host) from making browser requests bypass the deployed API service.
  ...(process.env.NODE_ENV === 'production'
    ? { env: { NEXT_PUBLIC_API_URL: '/api/v1' } }
    : {}),
};

module.exports = nextConfig;
