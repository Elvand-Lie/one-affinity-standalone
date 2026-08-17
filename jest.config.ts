import type { Config } from 'jest';
import nextJest from 'next/jest.js';

const createJestConfig = nextJest({
  dir: './',
});

const customConfig: Config = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  testMatch: [
    '<rootDir>/src/**/__tests__/**/*.{ts,tsx}',
    '<rootDir>/src/**/*.{test,spec}.{ts,tsx}',
  ],
};

export default async function jestConfig() {
  const nextConfig = await createJestConfig(customConfig)();
  return {
    ...nextConfig,
    transformIgnorePatterns: [
      '/node_modules/(?!(react-markdown|remark-.*|.*-tokens|html-url-attributes|vfile.*|unified|bail|is-plain-obj|trough|decode-named-character-reference|character-entities|property-information|hast-util-.*|mdast-util-.*|micromark.*|unist-util-.*|devlop|estree-util-.*|ccount|escape-string-regexp|markdown-table|trim-lines|longest-streak|zwitch)/)',
    ],
  };
}
