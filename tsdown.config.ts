import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['src/index.ts', 'src/run.ts'],
  format: ['esm'],
  clean: true,
})
