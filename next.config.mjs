/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: ["127.0.0.1"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "e-cdns-images.dzcdn.net"
      },
      {
        protocol: "https",
        hostname: "cdn-images.dzcdn.net"
      },
      {
        protocol: "https",
        hostname: "is1-ssl.mzstatic.com"
      },
      {
        protocol: "https",
        hostname: "is2-ssl.mzstatic.com"
      },
      {
        protocol: "https",
        hostname: "is3-ssl.mzstatic.com"
      },
      {
        protocol: "https",
        hostname: "is4-ssl.mzstatic.com"
      },
      {
        protocol: "https",
        hostname: "is5-ssl.mzstatic.com"
      }
    ]
  }
};

export default nextConfig;
