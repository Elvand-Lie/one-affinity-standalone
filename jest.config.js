/* eslint-disable @typescript-eslint/no-require-imports */
const nextJest = require('next/jest');

const createJestConfig = nextJest({
  dir: './',
});

const customConfig = {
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

module.exports = async () => {
  const nextConfig = await createJestConfig(customConfig)();
  return {
    ...nextConfig,
    transformIgnorePatterns: [
      '/node_modules/(?!(react-markdown|remark-.*|.*-tokens|html-url-attributes|vfile.*|unified|bail|is-plain-obj|trough|decode-named-character-reference|character-entities|property-information|hast-util-.*|mdast-util-.*|micromark.*|unist-util-.*|devlop|estree-util-.*|ccount|escape-string-regexp|markdown-table|trim-lines|longest-streak|zwitch)/)',
    ],
  };
};
