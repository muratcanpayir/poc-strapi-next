/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'http', hostname: 'localhost', port: '1337', pathname: '/uploads/**' },
      // prod Strapi için örnek:
      // { protocol: 'https', hostname: 'api.my-strapi.com', pathname: '/uploads/**' },
    ],
  },
};
export default nextConfig;
