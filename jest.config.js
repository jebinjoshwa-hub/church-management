module.exports = {
  preset: '@react-native/jest-preset',
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native|@react-native-async-storage|@react-navigation|react-native-safe-area-context|react-native-screens)/)',
  ],
};
