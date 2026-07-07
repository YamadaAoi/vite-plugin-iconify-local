import { defineConfig } from 'tsup'
import { resolve } from 'path'

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  target: 'node18',
  outDir: 'dist',
  dts: true,
  sourcemap: false,
  clean: true,
  splitting: false,
  bundle: true,
  minify: true,
  external: [/^node:.*/],
  esbuildOptions(options) {
    options.alias = {
      '@': resolve(__dirname, 'src')
    }
  }
})
