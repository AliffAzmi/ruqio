import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');
export default withNextIntl({
  poweredByHeader: false,
  devIndicators: false,
  output: 'standalone',
  outputFileTracingExcludes: {
    '/*': [
      './.local/**/*',
      './.cache/**/*',
      './.tools/**/*',
      './.env*',
      './tests/**/*',
      './scripts/**/*',
      './docs/**/*',
    ],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'same-origin' },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
});
