import { loadEnv } from 'vite';
// import swc from 'unplugin-swc';
import { EnvData } from '@/config';
import { defineConfig } from 'vitest/config';

type Stringify<T> = {
  [K in keyof T]: T[K] extends number | string[] | boolean ? string : T[K];
};

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '') as unknown as Partial<
    Stringify<EnvData>
  >;

  console.log(
    `Running Vitest in "${mode}" mode with the following environment variables:`,
  );

  return {
    resolve: {
      tsconfigPaths: true,
    },
    test: {
      root: './',
      globals: true,
      setupFiles: ['./vitest.setup.ts'],
      globalSetup: ['./vitest.setup.ts'],
      exclude: [
        '**/node_modules/**',
        '**/dist/**',
        '**/.idea/**',
        '**/coverage/**',
      ],
      silent: 'passed-only',
      reporters: ['tree'],
      hookTimeout: 30000,
      maxWorkers: env.VITEST_MAX_WORKERS,
    },
    plugins: [
      // swc.vite({
      //   jsc: {
      //     parser: {
      //       syntax: 'typescript',
      //       decorators: true,
      //     },
      //     transform: {
      //       legacyDecorator: true,
      //       decoratorMetadata: true,
      //     },
      //   },
      // }),
      // swc.vite({ module: { type: 'es6' } }),
    ],
  };
});
