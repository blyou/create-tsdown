# @blyou/create-tsdown

Scaffold a new [tsdown](https://tsdown.dev) project from the built-in templates.

## Usage

```bash
pnpm create @blyou/tsdown [path]
```

Or with npm:

```bash
npm create @blyou/tsdown@latest [path]
```

If `path` is omitted, you will be prompted for a package name. The generated
project is named after the target directory.

### Options

- `-t, --template <template>` — template to use: `default` or `vue`

### Examples

```bash
# Create a TypeScript package
pnpm create @blyou/tsdown my-lib

# Create a Vue component library
pnpm create @blyou/tsdown my-components --template vue
```

## Templates

- `default` — a TypeScript package with tsdown, ESLint, oxlint, oxfmt,
  commitlint, simple-git-hooks and Vitest.
- `vue` — a Vue component library with the same tooling plus Vite playground,
  Vue plugin and browser tests.

After scaffolding, run:

```bash
cd <path>
pnpm install
pnpm run build
```

## Development

```bash
pnpm install
pnpm dev        # run the CLI from source
pnpm build      # build the CLI
pnpm typecheck
pnpm lint
pnpm release    # bump the version and tag a release
```

## License

[MIT](./LICENSE)
