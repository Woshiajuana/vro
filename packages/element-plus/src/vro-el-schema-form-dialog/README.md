# VroElSchemaFormDialog

### 介绍

基于 `ElDialog` 和 `VroElSchemaForm` 的弹窗表单组件。组件内置校验、提交 loading、确认/取消按钮，适合编辑、新建等弹窗表单场景。

当前版本支持：

- 通过 `dialogProps` 透传 `ElDialog` 属性，例如宽度、位置、是否点遮罩关闭等。
- 通过 `cancelHandler` 自定义取消按钮行为，决定是否以及何时关闭弹窗。
- 通过 `show(props)` 在打开时传入动态 props。
- 通过 `useVroElSchemaFormDialog` 或 `showVroElSchemaFormDialog` 函数式调用。

## 代码演示

### 基础用法

```html
<template>
  <el-button type="primary" @click="openDialog">打开弹窗</el-button>
  <vro-el-schema-form-dialog
    ref="dialogRef"
    title="编辑用户"
    :schema="schema"
    :request="handleRequest"
    :form-props="{ labelWidth: '90px', labelPosition: 'right' }"
    confirm-button-text="保存"
    cancel-button-text="关闭"
    @confirm="handleConfirm"
    @cancel="handleCancel"
  />
</template>

<script setup lang="ts">
  import { ref } from 'vue'
  import type { VroElSchemaFormDialogInstance, VroElSchemaFormSchema } from '@vrojs/element-plus'

  const dialogRef = ref<VroElSchemaFormDialogInstance>()
  const schema = ref<VroElSchemaFormSchema>({
    username: {
      label: '用户名',
      value: '',
      is: 'ElInput',
      rules: [{ required: true, message: '请填写用户名', trigger: 'blur' }],
    },
  })

  const openDialog = () => {
    dialogRef.value?.show({})
  }

  const handleRequest = async (data) => {
    return data
  }

  const handleConfirm = (data) => {
    console.log(data)
  }

  const handleCancel = (reason) => {
    console.log('取消原因：', reason)
  }
</script>
```

### Hook 调用

`useVroElSchemaFormDialog` 负责创建 schema、绑定编辑数据和发起请求。

```ts
import { useVroElSchemaFormDialog } from '@vrojs/element-plus'

const { trigger: openEditDialog } = useVroElSchemaFormDialog(
  (row) => createUserSchema(row),
  async (params, row) => updateUser(row?.id, params),
  {
    resolveProps: (row) => ({
      title: row ? '编辑用户' : '新建用户',
      dialogProps: { width: '600px', top: '8vh' },
    }),
    trigger: () => ElMessage.success('保存成功'),
  },
)

await openEditDialog(currentRow)
```

`createVroElSchemaFormDialog()` 可以先绑定泛型数据类型，再复用同一份配置。

### 函数调用

```ts
import { showVroElSchemaFormDialog } from '@vrojs/element-plus'

const data = await showVroElSchemaFormDialog({
  title: '新建用户',
  schema,
  request: async (value) => value,
  dialogProps: { width: '600px', top: '8vh' },
})
```

取消时函数会以取消原因 reject，由项目层面的统一错误处理接管，调用处无需重复捕获。

### 全局默认配置

```ts
import { setVroElSchemaFormDialogOptions } from '@vrojs/element-plus'

setVroElSchemaFormDialogOptions({
  dialogProps: { width: '600px' },
  formProps: { labelWidth: '120px' },
  confirmButtonProps: { type: 'primary' },
  cancelButtonText: '关闭',
  confirmButtonText: '保存',
})
```

配置对组件写法和函数调用都生效。最终 props 的覆盖优先级为：

```text
show() 动态 props > 全局配置 > 组件 props / 默认值
```

对象类属性（如 `dialogProps`、`formProps`、`cancelButtonProps`、`confirmButtonProps`）按整个 prop 覆盖，不做字段级合并。`schema` 和 `request` 不支持全局配置。

### 透传 ElDialog 属性

通过 `dialogProps` 配置内部 `ElDialog`，例如宽度、顶部距离、是否允许点击遮罩关闭等。

```html
<vro-el-schema-form-dialog
  ref="dialogRef"
  title="编辑用户"
  :schema="schema"
  :dialog-props="{ width: '600px', top: '8vh', closeOnClickModal: true }"
/>
```

`dialogProps` 在组件内置的 `title`、`style`、`closeOnClickModal` 等属性之后绑定，因此可用于覆盖这些属性。`@close`、`@closed`、`@opened` 仍由组件内部管理，不建议在 `dialogProps` 中重复传入。

### 自定义取消行为

`cancelHandler` 会在点击取消按钮时调用，回调参数包含内部实例和关闭方法：

```ts
interface VroElSchemaFormDialogContext {
  schemaFormRef: Ref<VroElSchemaFormInstance | null>
  dialogRef: Ref<DialogInstance | null>
  hide: (reason?: unknown) => Promise<void>
}
```

传入 `cancelHandler` 后，组件不会自动关闭弹窗；需要关闭时请在回调中主动调用 `hide()`。

```ts
await showVroElSchemaFormDialog({
  title: '编辑用户',
  schema,
  cancelHandler: async ({ hide }) => {
    await ElMessageBox.confirm('确定放弃编辑吗？', '提示', { type: 'warning' })
    await hide('cancel')
  },
})
```

`cancelHandler` 是普通 prop，不会被当作 `cancel` 事件监听器，二者可以同时使用。

### 自定义底部按钮文本

```html
<vro-el-schema-form-dialog
  ref="dialogRef"
  title="编辑用户"
  confirm-button-text="保存"
  cancel-button-text="关闭"
  :schema="schema"
/>
```

### 隐藏按钮

```html
<vro-el-schema-form-dialog
  ref="dialogRef"
  title="编辑用户"
  :schema="schema"
  :show-cancel-button="false"
  :show-confirm-button="false"
/>
```

### 自定义按钮属性

通过 `cancelButtonProps` 和 `confirmButtonProps` 透传 `ElButton` 属性，例如按钮尺寸、类型和样式。

```html
<vro-el-schema-form-dialog
  :schema="schema"
  :cancel-button-props="{ plain: true, size: 'small' }"
  :confirm-button-props="{ type: 'success', size: 'small' }"
/>
```

### 字段插槽

具名插槽会转发给内部 `VroElSchemaForm`，可配合 schema 字段的 `slots` 和 `itemSlots` 使用。

```html
<vro-el-schema-form-dialog ref="dialogRef" title="编辑站点" :schema="schema">
  <template #prepend>
    <span>https://</span>
  </template>
</vro-el-schema-form-dialog>
```

```ts
const schema = {
  website: {
    label: '网址',
    value: '',
    is: 'ElInput',
    slots: {
      prepend: 'prepend',
    },
  },
}
```

### 标签宽度

通过 `formProps` 配置内部 `ElForm`，例如 `formProps.labelWidth`、`formProps.labelPosition`。

```html
<vro-el-schema-form-dialog
  ref="dialogRef"
  title="编辑用户"
  :schema="schema"
  :form-props="{ labelWidth: '90px', labelPosition: 'right' }"
/>
```

## API

### 属性 Props

<table>
  <tbody>
    <tr>
      <td>名称</td>
      <td>类型</td>
      <td>默认值</td>
    </tr>
    <tr v-for="(item, key) in vroElSchemaFormDialogProps" :key="key">
      <td>{{ key }}</td>
      <td>{{ parseType(item.type || item) }}</td>
      <td>{{ reserve(item.default, '-') }}</td>
    </tr>
  </tbody>
</table>

### 插槽 Slots

<table>
  <tbody>
    <tr>
      <td>名称</td>
      <td>说明</td>
    </tr>
    <tr>
      <td>default</td>
      <td>透传给内部 VroElSchemaForm 的默认插槽</td>
    </tr>
    <tr>
      <td>schema 字段 slots 配置中的 key</td>
      <td>转发给内部 VroElSchemaForm 的字段组件插槽</td>
    </tr>
    <tr>
      <td>schema 字段 itemSlots 配置中的 key</td>
      <td>转发给内部 VroElSchemaForm 的 ElFormItem 插槽</td>
    </tr>
  </tbody>
</table>

### 实例方法

<table>
  <tbody>
    <tr>
      <td>名称</td>
      <td>说明</td>
    </tr>
    <tr>
      <td>elDialog</td>
      <td>内部 ElDialog 实例</td>
    </tr>
    <tr>
      <td>vroElSchemaForm</td>
      <td>内部 VroElSchemaForm 实例</td>
    </tr>
    <tr>
      <td>show</td>
      <td>打开弹窗；需传入 props 对象，可传动态属性，优先级高于全局配置</td>
    </tr>
    <tr>
      <td>hide</td>
      <td>关闭弹窗；会触发 cancel 事件，函数式调用会以传入的 reason reject</td>
    </tr>
  </tbody>
</table>

### 事件 Events

<table>
  <tbody>
    <tr>
      <td>名称</td>
      <td>参数</td>
      <td>说明</td>
    </tr>
    <tr>
      <td>confirm</td>
      <td>data</td>
      <td>确认成功后触发</td>
    </tr>
    <tr>
      <td>cancel</td>
      <td>reason</td>
      <td>关闭弹窗时触发；默认关闭路径的 reason 为 <code>cancel:close</code>，主动 hide(reason) 时为传入值</td>
    </tr>
    <tr>
      <td>closed</td>
      <td>-</td>
      <td>弹窗关闭动画结束后触发</td>
    </tr>
    <tr>
      <td>change-field</td>
      <td>{ key, value }</td>
      <td>内部表单字段 change 时触发</td>
    </tr>
    <tr>
      <td>input-field</td>
      <td>{ key, value }</td>
      <td>内部表单字段 input 时触发</td>
    </tr>
  </tbody>
</table>

### 样式变量

<table>
  <tbody>
    <tr>
      <td>名称</td>
      <td>默认值</td>
    </tr>
    <tr>
      <td>--vro-el-schema-form-dialog-width</td>
      <td>520px</td>
    </tr>
  </tbody>
</table>

<script setup lang="ts">
  import { reserve } from '@daysnap/utils'
  import { VroElSchemaFormDialog, vroElSchemaFormDialogProps } from '.'
  import { parseType } from '../utils'
</script>
