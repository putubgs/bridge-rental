/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ["@sendgrid/mail", "pg"],
  },
  async redirects() {
    return [
      {
        source: '/reservation',
        destination: '/reservation/car-choices',
        permanent: true,
      },
    ];
  },
};

module.exports = nextConfig;
