# useAsyncVisible

### 介绍

用于把「显示弹窗/抽屉」和「异步加载数据」组合成一个动作。

调用 `show(...args)` 时会：

1. 将 `visible` 置为 `true`
2. 把本次参数元组保存到 `payload`
3. 执行传入的异步 `task`

任务状态继续由 `useAsyncTask` 维护，可以直接使用返回的 `data`、`error`、`loading`。

## 代码演示

### 基础用法

```vue
<template>
  <el-button @click="show(row.id)">查看详情</el-button>

  <el-dialog v-model="visible" title="详情">
    <div v-loading="loading">
      <p v-if="error">加载失败</p>
      <pre v-else>{{ data }}</pre>
    </div>
  </el-dialog>
</template>

<script setup lang="ts">
  import { useAsyncVisible } from '@vrojs/use'

  const { visible, data, error, loading, show, hide } = useAsyncVisible(async (id: number) => {
    const res = await fetch(`/api/user/${id}`)
    return res.json()
  })

  // 需要主动关闭时可调用 hide()
</script>
```

### 多参数任务

`show()` 的参数会原样传给 `task`，整组参数保存在 `payload` 中。

```ts
const { show, payload, data } = useAsyncVisible(
  async (id: number, keyword = '', page = 1) => {
    return fetchList({ id, keyword, page })
  },
)

show(1, 'vro', 2)
// payload.value => [1, 'vro', 2]
```

### 关闭弹窗

`hide()` 只负责把 `visible` 置为 `false`，不会中断正在执行的任务，也不会重置 `data`、`error` 或 `payload`。

```ts
const { visible, hide, show } = useAsyncVisible(fetchDetail)

show(id)
hide()
```

## API

### 参数

| 名称 | 类型 | 说明 |
| --- | --- | --- |
| task | `(...args) => any` | 显示时执行的任务函数，支持同步或异步返回值 |

### 返回值

| 名称 | 类型 | 说明 |
| --- | --- | --- |
| visible | `Ref<boolean>` | 是否显示，调用 `show()` 时置为 `true` |
| payload | `Ref<Parameters<T>>` | 最近一次 `show()` 的完整参数元组 |
| show | `(...args: Parameters<T>) => Promise<void>` | 显示并执行任务 |
| hide | `() => void` | 隐藏，不中断任务 |
| data | `Ref<Awaited<ReturnType<T>> \| undefined>` | 任务返回值 |
| error | `Ref<unknown>` | 任务错误 |
| loading | `Ref<boolean>` | 任务是否执行中 |

## 行为说明

- `show()` 会先设置 `visible` 和 `payload`，再触发任务。
- 重复调用 `show()` 会使用最新一次的参数执行任务；并发场景需要业务侧自行处理竞态。
- `useAsyncVisible` 没有暴露 `useAsyncTask` 的 `trigger`，请统一使用 `show(...args)`。
- 当前不接收 `useAsyncTaskOptions`。如需 `immediate`、`activated`、`throwError`、`onError` 等配置，请直接使用 `useAsyncTask`。
