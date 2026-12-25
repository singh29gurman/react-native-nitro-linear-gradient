module.exports = {
  testEnvironment: 'node',
  transform: {
    '^.+\\.(js|jsx|ts|tsx)$': 'babel-jest',
  },
  testPathIgnorePatterns: ['/node_modules/', '/example/', '/lib/', '/dist/'],
  modulePathIgnorePatterns: [
    '<rootDir>/example/',
    '<rootDir>/lib/',
    '<rootDir>/dist/',
  ],
  globals: {
    __DEV__: true,
  },
};
