import path from 'path'
import { readFile } from 'fs/promises'
import { emptyDir, outputFile } from 'fs-extra'
import fg from 'fast-glob'
import type { Plugin, ResolvedConfig } from 'vite'
import { cleanupSVG, runSVGO, SVG } from '@iconify/tools'
import type { IconifyIcon } from '@iconify/tools/lib/svg'

interface IconifyIconPluginOption {
  iconDir: string
  destDir: string
  prefix?: string
}

async function buildIcons(option: IconifyIconPluginOption, root: string) {
  const { iconDir, destDir, prefix } = option
  const iDir = path.resolve(root, iconDir)
  const dDir = path.resolve(root, destDir)

  await emptyDir(dDir)

  const files = await fg('**/*.svg', { cwd: iDir })

  const allFiles = await Promise.allSettled(
    files.map(file => createIcon(file, iDir, dDir, prefix ?? 'custom'))
  )

  const svgNames = new Set<string>()
  const svgAll: {
    prefix: string
    icons: Record<string, IconifyIcon>
  } = {
    prefix: prefix ?? 'custom',
    icons: {}
  }

  allFiles.forEach(result => {
    if (result.status === 'fulfilled' && result.value?.length) {
      svgNames.add(result.value[0])
      svgAll.icons[result.value[0]] = result.value[1]
    }
  })

  await outputFile(
    path.join(dDir, prefix ?? 'custom', '000-iconify-icon-set.json'),
    JSON.stringify(Array.from(svgNames)),
    {
      encoding: 'utf-8'
    }
  )

  await outputFile(
    path.join(dDir, prefix ?? 'custom', '000-iconify-icon-all.json'),
    JSON.stringify(svgAll),
    {
      encoding: 'utf-8'
    }
  )
}

async function createIcon(
  file: string,
  iDir: string,
  dDir: string,
  prefix: string
) {
  let res: [string, IconifyIcon] | undefined
  try {
    const fullPath = path.join(iDir, file)
    const name = path.basename(fullPath).replace(path.extname(fullPath), '')
    const svgContent = await readFile(fullPath, 'utf-8')
    const svg = new SVG(svgContent)
    await cleanupSVG(svg)
    runSVGO(svg)
    const icon = svg.getIcon()
    const json = JSON.stringify(icon, null, '\t') + '\n'
    await outputFile(path.join(dDir, prefix, `${name}.json`), json, {
      encoding: 'utf-8'
    })
    res = [name, icon]
  } catch (err) {
    console.error('创建 iconify-icon 异常', err)
  }
  return res
}

export default function iconifyVue2Local(
  option: IconifyIconPluginOption
): Plugin {
  let debounceTimer: ReturnType<typeof setTimeout> | undefined
  let root: string = process.cwd()

  return {
    name: 'iconify-vue2-local',
    async configResolved(config: ResolvedConfig) {
      root = config.root
      try {
        await buildIcons(option, root)
      } catch (err) {
        console.error('创建 iconify-icon 异常', err)
      }
    },
    configureServer(server) {
      const iconDir = path.resolve(root, option.iconDir)
      server.watcher.add(iconDir)
      server.watcher.on('all', (eventName, filePath) => {
        const relativePath = path.relative(iconDir, filePath)
        if (relativePath.startsWith('..')) {
          return
        }
        clearTimeout(debounceTimer)
        debounceTimer = setTimeout(() => {
          console.log(`iconify-icon目标 【${filePath}】 进行${eventName}操作`)
          buildIcons(option, root).catch(err => {
            console.error('创建 iconify-icon 异常', err)
          })
        }, 300)
      })
    }
  }
}
