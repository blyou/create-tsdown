import { defineConfig } from 'tsdown'

export default defineConfig({
  dts: {
    generator: 'oxc',
  },
  exports: true,
  // ...config options
  format: ['esm', 'cjs'],
})
