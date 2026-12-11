import { onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

/**
 * 获取路由参数，并将指定的参数作为一次性参数（在页面挂载后从 URL 清除）。
 * 未传入 keys 数组的参数不会被清除，但依然可以通过解构获取到。
 *
 * @example
 * // URL: /detail?x=1&y=2&z=3
 * const { x, y, z } = useConsumeQuery<{ x: string; y: string; z: string }>(['x', 'y'])
 * // x 和 y 会被一次性清除，z 会保留在 URL 上。
 */
export function useConsumeQuery<T extends Record<string, any> = Record<string, string | undefined>>(
  keys: (keyof T)[],
): T {
  const route = useRoute()
  const router = useRouter()

  // ✅ 1. 提取 URL 上的所有参数，并转换为指定的 T 类型
  const result = {} as T
  Object.keys(route.query).forEach((key) => {
    const value = route.query[key]
    // Vue Router 的 query 可能是数组，这里统一取第一个值
    result[key as keyof T] = (Array.isArray(value) ? value[0] : value) as T[keyof T]
  })

  // ✅ 2. 在组件挂载后，仅从 URL 中抹去传入 keys 数组的参数
  onMounted(() => {
    const currentQuery = { ...route.query }
    let hasChange = false

    keys.forEach((key) => {
      if (currentQuery[key as string] !== undefined) {
        delete currentQuery[key as string]
        hasChange = true
      }
    })

    // 只有当确实存在需要清理的参数时，才执行 replace
    if (hasChange) {
      router.replace({
        path: route.path,
        query: currentQuery,
        hash: route.hash,
      })
    }
  })

  return result
}
