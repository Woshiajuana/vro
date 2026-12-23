# VroElAsyncDialog

### 介绍

基于 `ElDialog` 的异步弹窗。调用 `show(options)` 时显示弹窗并触发 `request`，请求期间展示骨架屏；请求完成后，将 `props` 与 `request` 返回值浅合并，合并结果展开渲染默认插槽，或作为 `is` 对应组件的 props。

支持组件式引用和函数式调用两种方式。函数式调用无法透传插槽，请使用 `is` + `props` / `request` 展示异步数据。

## 代码演示

### 组件式打开

```html
<demo-block title="基础用法">
  <button @click="handleDialogShow()">打开弹窗</button>

  <vro-el-async-dialog ref="dialogRef">
    <template #default="{ size }">
      <p>size => {{ size }}</p>
    </template>
  </vro-el-async-dialog>
</demo-block>
```

```ts
import { useTemplateRef } from 'vue'

const dialogRef = useTemplateRef('dialogRef')

const handleDialogShow = () => {
  dialogRef.value?.show({
    title: '详情',
    request: () => fetchDetail(),
  })
}
```

默认插槽的作用域为 `props` 与 `request` 结果的合并对象，并额外提供 `hide`、`refresh`、`request`。

### 函数式打开

```ts
import { defineComponent, h, markRaw } from 'vue'
import { showVroElAsyncDialog } from '@vrojs/element-plus'

const DataView = markRaw(
  defineComponent({
    props: {
      label: String,
      size: Number,
    },
    setup(props) {
      return () => h('p', `${props.label} => ${props.size}`)
    },
  }),
)

showVroElAsyncDialog({
  title: '详情',
  props: { label: 'size' },
  request: () => fetchDetail(),
  is: DataView,
})
```

`props` 提供基础属性，`request` 返回值与之浅合并（同名字段以 `request` 结果为准），再整体展开传给 `DataView`。

## API

### Props

这里的 Props 指传给 `show(options)` 或 `showVroElAsyncDialog(props)` 的配置。

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| title | `string` | - | 弹窗标题 |
| request | `() => Data \| Promise<Data>` | - | 打开弹窗时触发的异步请求，返回值与 `props` 浅合并后作为异步数据 |
| props | `ComponentProps` | `{}` | 透传给 `is` 对应组件的基础属性，会与 `request` 返回值浅合并（后者优先），合并结果也作为默认插槽作用域 |
| is | `Raw<object>` | - | 请求完成后渲染的动态组件，仅用于函数式调用或不需要插槽的场景 |
| refresh | `() => void` | - | 通过 `@refresh` 和插槽 `refresh` 暴露给内容组件的刷新回调；骨架屏错误态的自带重试始终重新执行 `request` |
| dialogProps | `DialogProps` | - | 透传给 `ElDialog` 的属性 |
| skeletonProps | `Partial<VroElSkeletonProps>` | - | 透传给加载中/错误态骨架屏的属性 |

### Slots

| 名称 | 参数 | 说明 |
| --- | --- | --- |
| default | `{ ...props, ...requestResult, hide, refresh, request }` | 请求完成后渲染；展开 `props` 与 `request` 结果的合并对象，并附带 `hide`（关闭弹窗）、`refresh`、`request`（重新执行任务） |

### 实例方法

| 名称 | 说明 |
| --- | --- |
| show | `show(options)`，设置配置、显示弹窗并触发 `request` |
| hide | 关闭弹窗（将内部 `visible` 置为 `false`） |

### 命令式调用

```ts
showVroElAsyncDialog<T = any>(
  props: Partial<VroElAsyncDialogProps>,
  appContext?: AppContext | null,
): Promise<T>
```

- `props`：与 `show(options)` 一致的配置
- `appContext`：可选，手动指定应用上下文
- `show()` 在 `request` 完成后即 resolve，而不是等待弹窗关闭；请求失败时由 `VroElSkeleton` 展示错误态并提供重试
- 弹窗关闭后组件实例会自动销毁
