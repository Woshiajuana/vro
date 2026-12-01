# VroElAsyncDialog

### 介绍

基于 `ElDialog` 的异步弹窗。调用 `show()` 时触发 `request`，请求期间展示骨架屏；请求完成后渲染默认插槽，或通过 `is`、`props`、`dataProp` 渲染指定组件。

支持组件式引用和函数式调用两种方式。函数式调用无法透传插槽，请使用 `is` + `dataProp` 展示异步数据。

## 代码演示

### 组件式打开

```html
<demo-block title="基础用法">
  <button @click="handleDialogShow()">打开弹窗</button>

  <vro-el-async-dialog ref="dialogRef">
    <template #default="{ data }">
      <p>数据 => {{ data }}</p>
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

### 函数式打开

```ts
import { defineComponent, h, markRaw } from 'vue'
import { showVroElAsyncDialog } from '@vrojs/element-plus'

const DataView = markRaw(
  defineComponent({
    props: {
      data: Object,
    },
    setup(props) {
      return () => h('p', `数据 => ${JSON.stringify(props.data)}`)
    },
  }),
)

showVroElAsyncDialog({
  title: '详情',
  request: () => fetchDetail(),
  is: DataView,
  dataProp: 'data',
})
```

## API

### Props

这里的 Props 指传给 `show(options)` 或 `showVroElAsyncDialog(props)` 的配置。

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| title | `string` | - | 弹窗标题 |
| request | `() => Data \| Promise<Data>` | - | 打开弹窗时触发的异步请求，返回值作为异步数据 |
| dialogProps | `DialogProps` | - | 透传给 `ElDialog` 的属性 |
| is | `Raw<object>` | - | 请求完成后渲染的动态组件，仅用于函数式调用或不需要插槽的场景 |
| props | `ComponentProps` | - | 透传给 `is` 对应组件的属性 |
| dataProp | `string` | - | 将 `request` 返回的数据以该属性名注入 `is` 对应组件 |
| skeletonProps | `Partial<VroElSkeletonProps>` | - | 透传给加载中/错误态骨架屏的属性 |

### Slots

| 名称 | 参数 | 说明 |
| --- | --- | --- |
| default | `{ data, hide }` | 当没有 `request` 或已有数据时渲染；`data` 为请求结果，`hide` 是组件暴露的关闭入口（当前实现仅返回 `visible`） |

### 实例方法

| 名称 | 说明 |
| --- | --- |
| show | `show(options)`，设置配置、触发请求并显示弹窗 |
| hide | 当前实现仅返回 `visible`，不会修改弹窗显示状态 |

### 命令式调用

```ts
showVroElAsyncDialog<T = any>(
  props: Partial<VroElAsyncDialogProps>,
  appContext?: AppContext | null,
): Promise<T>
```

- `props`：与 `show(options)` 一致的配置
- `appContext`：可选，手动指定应用上下文
- 弹窗关闭后组件实例会自动销毁
