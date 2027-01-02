import path from 'node:path';
import { defineConfig, mergeConfig } from 'vite';
import config from 'react-native-builder-bob/vite-config';
import pack from '../package.json' with { type: 'json' };

export default defineConfig((env) =>
  mergeConfig(config(env), {
    base: './',
    resolve: {
      alias: {
        [pack.name]: path.resolve(import.meta.dirname, '../src/index.tsx'),
      },
      dedupe: Object.keys(pack.peerDependencies),
    },
  })
);
