# vite-plugin-iconify-vue2-local

将本地 SVG 图标转换为 [Iconify](https://iconify.design/) 标准 JSON 格式，供 `@iconify/vue2/offline` 离线使用的 Vite 插件

## 安装

```bash
npm i vite-plugin-iconify-vue2-local -D
```

## 使用

在 `vite.config.ts` 中配置插件：

```typescript
import iconifyVue2Local from 'vite-plugin-iconify-vue2-local'

export default defineConfig({
  plugins: [
    iconifyVue2Local({
      iconDir: 'src/icons',
      destDir: 'public/static/icons',
      prefix: 'custom'
    })
  ]
})
```

插件在构建/开发启动时自动扫描 `iconDir` 下的 SVG，输出到 `destDir`，并在开发模式下监听 `iconDir` 的文件变更自动重新生成

### 在组件中使用

```typescript
import { Icon, addIcon } from '@iconify/vue2/offline'

// 按需加载单个图标
import customArrow from 'public/static/icons/custom/arrow.json'
addIcon('custom:arrow', customArrow)

// 或全量加载（读取 000-iconify-icon-all.json）
// import allIcons from 'public/static/icons/custom/000-iconify-icon-all.json'
// Object.entries(allIcons.icons).forEach(([name, icon]) => addIcon(`custom:${name}`, icon))

// 模板中使用
// <Icon icon="custom:arrow" />
```

## 选项

| 参数      | 类型     | 默认值     | 说明                                       |
| --------- | -------- | ---------- | ------------------------------------------ |
| `iconDir` | `string` | —          | 存放 SVG 源文件的目录（相对于项目根）      |
| `destDir` | `string` | —          | 输出 JSON 的目标目录（相对于项目根）       |
| `prefix`  | `string` | `'custom'` | 图标的 Iconify 前缀，如 `custom:icon-name` |

## 输出结构

```
destDir/
└── {prefix}/
    ├── 000-iconify-icon-set.json    # 图标名称列表
    ├── 000-iconify-icon-all.json    # 所有图标的完整数据集合
    ├── icon-a.json                  # 单个图标
    └── icon-b.json
```

## License

MIT
