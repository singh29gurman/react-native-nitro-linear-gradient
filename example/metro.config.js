const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');
const path = require('path');
const pak = require('../package.json');

const root = path.resolve(__dirname, '..');

const modules = Object.keys({
  ...pak.peerDependencies,
});

const nodeModulesPaths = [path.resolve(path.join(__dirname, './node_modules'))];

const defaultConfig = getDefaultConfig(__dirname);

const escapeRegExp = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const defaultBlockList = defaultConfig.resolver.blockList;
const defaultBlockListEntries = Array.isArray(defaultBlockList)
  ? defaultBlockList
  : defaultBlockList
    ? [defaultBlockList]
    : [];

const blockedPeerDeps = modules.map(
  m =>
    new RegExp(
      `^${escapeRegExp(path.join(root, 'node_modules', m))}${escapeRegExp(path.sep)}.*$`,
    ),
);

const blockListEntries = [...defaultBlockListEntries, ...blockedPeerDeps];
const blockList =
  blockListEntries.length > 0
    ? new RegExp(blockListEntries.map(pattern => `(?:${pattern.source})`).join('|'))
    : undefined;

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('metro-config').MetroConfig}
 */
const config = {
  watchFolders: [root],

  // We need to make sure that only one version is loaded for peerDependencies
  // So we block them at the root, and alias them to the versions in example's node_modules
  resolver: {
    blockList,

    nodeModulesPaths,

    extraNodeModules: modules.reduce((acc, name) => {
      acc[name] = path.join(__dirname, 'node_modules', name);
      return acc;
    }, {}),
  },

  transformer: {
    getTransformOptions: async () => ({
      transform: {
        experimentalImportSupport: false,
        inlineRequires: true,
      },
    }),
  },
};

module.exports = mergeConfig(defaultConfig, config);
