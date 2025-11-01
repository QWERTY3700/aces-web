module.exports = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: './src',
  testRegex: '\\.(spec|test)\\.ts$',
  transform: {
    '^.+\\.(t|j)s$': 'ts-jest',
  },
  collectCoverageFrom: ['**/*.{ts,js}', '!**/index.ts', '!**/*.spec.ts', '!**/*.test.ts'],
  coverageDirectory: '../coverage',
  testEnvironment: 'node',
};
