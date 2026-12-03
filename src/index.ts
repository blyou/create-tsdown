import { existsSync } from 'node:fs'
import { cp, readFile, readdir, rename, writeFile } from 'node:fs/promises'
import { basename, join, resolve } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { styleText } from 'node:util'
import { cancel, intro, isCancel, outro, select, spinner, text } from '@clack/prompts'

const DEFAULT_PATH = './my-tsdown-package'

export const templateOptions = [
  { value: 'default', label: 'Default' },
  { value: 'vue', label: 'Vue' },
] as const

export type Template = (typeof templateOptions)[number]['value']

/** 内置模板目录：开发时位于项目根目录，构建后与 dist 同级 */
const templatesDir = fileURLToPath(new URL('../templates/', import.meta.url))

export interface Options {
  path?: string
  template?: Template
}

/** 创建 tsdown 项目 */
export async function create(path: string | undefined, options: Options): Promise<void> {
  intro('Creating a tsdown project...')
  const resolved = await resolveOptions({ ...options, path })

  const s = spinner()
  s.start('Copying the template...')
  await scaffold(resolved.template, resolved.path)
  s.stop('Template copied')

  const pm = detectPackageManager()
  const cdCommand =
    resolve(resolved.path) === process.cwd()
      ? ''
      : `  ${styleText('green', `cd ${resolved.path}`)}\n`
  outro(
    `Done! Now run:\n${cdCommand}` +
      `  ${styleText('green', `${pm} install`)}\n` +
      `  ${styleText('green', `${pm} run build`)}\n`,
  )
}

/** 解析项目路径与模板，缺失时交互式询问 */
export async function resolveOptions(
  options: Options,
): Promise<{ path: string; template: Template }> {
  let path = options.path
  if (!path) {
    const answer = await text({
      message: 'What is the name of your package?',
      placeholder: DEFAULT_PATH,
    })
    if (isCancel(answer)) {
      cancel('Operation cancelled.')
      process.exit(1)
    }
    path = answer || DEFAULT_PATH
  }

  const values = templateOptions.map(option => option.value)
  let template = options.template
  if (template) {
    if (!values.includes(template)) {
      throw new Error(
        `Invalid template "${String(template)}". Available templates: ${values.join(', ')}`,
      )
    }
  } else {
    const answer = await select({
      message: 'Which template do you want to use?',
      options: [...templateOptions],
      initialValue: 'default',
    })
    if (isCancel(answer)) {
      cancel('Operation cancelled.')
      process.exit(1)
    }
    template = answer as Template
  }

  return { path, template }
}

/** 复制模板并写入项目名 */
async function scaffold(template: Template, target: string): Promise<void> {
  const targetDir = resolve(target)
  if (existsSync(targetDir) && (await readdir(targetDir)).length > 0) {
    throw new Error(`Target directory "${target}" is not empty.`)
  }

  await cp(join(templatesDir, template), targetDir, { recursive: true })

  // npm 打包会忽略 .gitignore，因此模板中以 _gitignore 存放，生成时还原
  const gitignorePath = join(targetDir, '_gitignore')
  if (existsSync(gitignorePath)) {
    await rename(gitignorePath, join(targetDir, '.gitignore'))
  }

  const pkgPath = join(targetDir, 'package.json')
  const pkg: Record<string, unknown> = JSON.parse(await readFile(pkgPath, 'utf8'))
  pkg.name = toPackageName(basename(targetDir))
  await writeFile(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`)
}

/** 将目录名转换为合法的 npm 包名 */
function toPackageName(name: string): string {
  return (
    name
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/^[._]+/, '')
      .replace(/[^a-z0-9\-~.]/g, '') || 'my-tsdown-package'
  )
}

/** 从 npm 注入的环境变量识别包管理器 */
function detectPackageManager(): string {
  const userAgent = process.env.npm_config_user_agent
  if (!userAgent) return 'npm'
  const name = userAgent.split(' ')[0]?.split('/')[0]
  return name === 'pnpm' || name === 'yarn' || name === 'bun' ? name : 'npm'
}
