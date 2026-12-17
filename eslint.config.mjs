import boundaries from './scripts/eslint-boundaries.mjs';
import { FlatCompat } from '@eslint/eslintrc';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const compat = new FlatCompat({ baseDirectory: path.dirname(fileURLToPath(import.meta.url)) });
const config = [
  {
    ignores: [
      '.next/**',
      'dist/**',
      '.cache/**',
      '.tools/**',
      '.local/**',
      'test-results/**',
      'next-env.d.ts',
      'coverage/**',
      'playwright-report/**',
    ],
  },
  {
    files: ['src/**/*.{ts,tsx,js,mjs}'],
    plugins: { ruqio: boundaries },
    rules: { 'ruqio/public-modules': 'error' },
  },
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
];

export default config;
