module.exports = {
  testEnvironment: "jsdom",

  setupFiles: ["<rootDir>/src/jestPolyfills.cjs"],

  setupFilesAfterEnv: ["<rootDir>/src/setupTests.js"],

  transform: {
    "^.+\\.[jt]sx?$": "babel-jest",
  },

  moduleNameMapper: {
    "\\.(css|less|scss)$": "<rootDir>/src/styleMock.cjs",
  },

  testMatch: ["**/tests/**/*.test.jsx"],
};
