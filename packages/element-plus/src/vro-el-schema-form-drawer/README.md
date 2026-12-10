# VroElSchemaFormDrawer

### 介绍

基于 `ElDrawer` 和 `VroElSchemaForm` 封装的抽屉表单，支持组件使用、实例调用、函数式调用以及字段插槽透传。

当前版本支持：

- 通过 `drawerProps` 透传 `ElDrawer` 属性，例如方向、尺寸、是否显示头部等。
- 通过 `cancelHandler` 自定义取消按钮行为，决定是否以及何时关闭抽屉。
- 通过 `show(props)` 在打开时传入动态 props。
- 通过 `setVroElSchemaFormDrawerOptions` 配置全局默认值。
- 通过 `useVroElSchemaFormDrawer` 或 `showVroElSchemaFormDrawer` 函数式调用。

## 代码演示

### 基础用法

```vue
<template>
  <el-button type="primary" @click="openDrawer">打开抽屉</el-button>
  <vro-el-schema-form-drawer
    ref="drawerRef"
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
  import type { VroElSchemaFormDrawerInstance, VroElSchemaFormSchema } from '@vrojs/element-plus'

  const drawerRef = ref<VroElSchemaFormDrawerInstance>()
  const schema = ref<VroElSchemaFormSchema>({
    username: {
      label: '用户名',
      value: '',
      is: 'ElInput',
      rules: [{ required: true, message: '请填写用户名', trigger: 'blur' }],
    },
  })

  const openDrawer = () => {
    drawerRef.value?.show({})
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

`useVroElSchemaFormDrawer` 返回 `[schema, trigger]`，`trigger` 内可通过 `instance.show()` 函数式打开抽屉。

```ts
import { useVroElSchemaFormDrawer } from '@vrojs/element-plus'

const [, openEditDrawer] = useVroElSchemaFormDrawer(
  createSchema,
  async (schema, instance) => {
    const data = await instance.show({
      title: '编辑用户',
      schema,
      request: (params) => updateUser(params),
      drawerProps: { width: '600px' },
    })

    console.log(data)
  },
  {
    onSuccess: () => ElMessage.success('保存成功'),
  },
)

await openEditDrawer(currentRow)
```

### 函数调用

```ts
import { showVroElSchemaFormDrawer } from '@vrojs/element-plus'

const data = await showVroElSchemaFormDrawer({
  title: '新建用户',
  schema,
  request: async (value) => value,
  drawerProps: { size: 'min(520px, 90vw)' },
})
```

取消时函数会以取消原因 reject，由项目层面的统一错误处理接管，调用处无需重复捕获。

### 全局默认配置

```ts
import { setVroElSchemaFormDrawerOptions } from '@vrojs/element-plus'

setVroElSchemaFormDrawerOptions({
  drawerProps: { size: 'min(520px, 90vw)' },
  formProps: { labelWidth: '120px' },
  confirmButtonProps: { type: 'primary' },
  cancelButtonText: '关闭',
  confirmButtonText: '保存',
})
```

配置对组件写法和函数调用都生效。最终 props 的覆盖优先级为：

```text
show() / instance.show() 动态 props > 全局配置 > 组件 props / 默认值
```

对象类属性（如 `drawerProps`、`formProps`、`cancelButtonProps`、`confirmButtonProps`）按整个 prop 覆盖，不做字段级合并。`schema` 和 `request` 不支持全局配置。

### 透传 ElDrawer 属性

通过 `drawerProps` 配置内部 `ElDrawer`，例如方向、尺寸、是否显示头部、是否允许点击遮罩关闭等。

```vue
<template>
  <vro-el-schema-form-drawer
    title="编辑用户"
    :schema="schema"
    :drawer-props="{ direction: 'btt', size: '70%', withHeader: false }"
  />
</template>
```

`drawerProps` 在组件内置的 `title`、`direction`、`size`、`withHeader`、`style`、`closeOnClickModal` 等属性之后绑定，因此可用于覆盖这些属性。`@close`、`@closed`、`@opened` 仍由组件内部管理，不建议在 `drawerProps` 中重复传入。

### 自定义取消行为

`cancelHandler` 会在点击取消按钮时调用，回调参数包含内部实例和关闭方法：

```ts
interface VroElSchemaFormDrawerContext {
  schemaFormRef: Ref<VroElSchemaFormInstance | null>
  drawerRef: Ref<DrawerInstance | null>
  hide: (reason?: unknown) => Promise<void>
}
```

传入 `cancelHandler` 后，组件不会自动关闭抽屉；需要关闭时请在回调中主动调用 `hide()`。

```ts
await showVroElSchemaFormDrawer({
  title: '编辑用户',
  schema,
  cancelHandler: async ({ hide }) => {
    await ElMessageBox.confirm('确定放弃编辑吗？', '提示', { type: 'warning' })
    await hide('cancel')
  },
})
```

`cancelHandler` 是普通 prop，不会被当作 `cancel` 事件监听器，二者可以同时使用。

### 自定义样式变量

```vue
<template>
  <vro-el-schema-form-drawer
    title="编辑用户"
    :schema="schema"
    :style="{
      '--vro-el-schema-form-drawer-padding': '20px',
      '--vro-el-schema-form-drawer-border-color': 'var(--el-border-color-light)',
      '--vro-el-schema-form-drawer-size': 'min(520px, 90vw)',
    }"
  />
</template>
```

### 自定义按钮属性

通过 `cancelButtonProps` 和 `confirmButtonProps` 透传 `ElButton` 属性，例如按钮尺寸、类型和样式。

```vue
<template>
  <vro-el-schema-form-drawer
    :schema="schema"
    :cancel-button-props="{ plain: true, size: 'small' }"
    :confirm-button-props="{ type: 'success', size: 'small' }"
  />
</template>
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
    <tr v-for="(item, key) in vroElSchemaFormDrawerProps" :key="key">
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
      <td>[field]</td>
      <td>透传给内部 VroElSchemaForm 的字段插槽</td>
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
      <td>show</td>
      <td>打开抽屉；需传入 props 对象，可传动态属性，优先级高于全局配置</td>
    </tr>
    <tr>
      <td>hide</td>
      <td>关闭抽屉；会触发 cancel 事件，函数式调用会以传入的 reason reject</td>
    </tr>
    <tr>
      <td>elDrawer</td>
      <td>内部 ElDrawer 实例</td>
    </tr>
    <tr>
      <td>vroElSchemaForm</td>
      <td>内部 VroElSchemaForm 实例</td>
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
      <td>关闭抽屉时触发；默认关闭路径的 reason 为 <code>cancel:close</code>，主动 hide(reason) 时为传入值</td>
    </tr>
    <tr>
      <td>closed</td>
      <td>-</td>
      <td>抽屉关闭动画结束后触发</td>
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
      <td>说明</td>
    </tr>
    <tr>
      <td>--vro-el-schema-form-drawer-padding</td>
      <td>20px</td>
      <td>抽屉头部和底部区域内边距</td>
    </tr>
    <tr>
      <td>--vro-el-schema-form-drawer-border-color</td>
      <td>var(--el-border-color)</td>
      <td>抽屉头部和底部分割线颜色</td>
    </tr>
    <tr>
      <td>--vro-el-schema-form-drawer-size</td>
      <td>520px</td>
      <td>抽屉默认尺寸，会作为 size 属性默认值使用</td>
    </tr>
  </tbody>
</table>

<script setup lang="ts">
  import { reserve } from '@daysnap/utils'
  import { VroElSchemaFormDrawer, vroElSchemaFormDrawerProps } from '.'
  import { parseType } from '../utils'
</script>
