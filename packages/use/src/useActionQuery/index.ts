import { isNotEmpty, isUndefined } from '@daysnap/utils'
import { nextTick, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

export function useActionQuery<T extends Record<string, any> = Record<string, string | undefined>>(
  keys: (keyof T)[],
  callback: (query: T) => void | Promise<void>,
) {
  const route = useRoute()
  const router = useRouter()

  // 判断是否包含目标参数
  const hasTargetKeys = (): boolean => {
    return keys.some((key) => isNotEmpty(route.query[key as string]))
  }

  // ✅ 合并监听：首次挂载 + 后续变化
  watch(
    () => route.query,
    async () => {
      // 1. 没有目标参数直接退出
      if (!hasTargetKeys()) return

      const query = route.query as T

      // 2. 确保 DOM 已挂载（替代原来的 setTimeout 0）
      // flush: 'post' 虽然保证了在渲染后执行，但如果是首次触发，加上 await nextTick() 会更保险
      await nextTick()

      try {
        // 3. 执行回调
        await callback(query)
      } finally {
        // 4. 清理参数
        const currentQuery = { ...route.query }
        let hasChange = false

        keys.forEach((key) => {
          if (!isUndefined(currentQuery[key as string])) {
            delete currentQuery[key as string]
            hasChange = true
          }
        })

        if (hasChange) {
          router.replace({
            path: route.path,
            query: currentQuery,
            hash: route.hash,
          })
        }
      }
    },
    {
      immediate: true,
      deep: true,
      flush: 'post',
    },
  )

  return route.query as T
}
