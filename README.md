# vite-plugin-iconify-local

## 功能

- 扫描项目指定文件夹内的svg图片
- 基于`@iconify/tools@2.2.6`生成符合`IconifyIcon`规范的`json`文件
- 用于`@iconify/vue2/offline`图标组件添加和使用

```typescript
import { Icon, addIcon } from '@iconify/vue2/offline'

// 编写方法按需或全量添加图标组件
```

## 使用

```typescript
import iconifyVue2Local from 'vite-plugin-iconify-vue2-local'

// vite 配置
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
