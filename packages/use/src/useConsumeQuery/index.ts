import { isUndefined } from '@daysnap/utils'
import { onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useQuery } from '../useQuery'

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

  const query = useQuery<T>()

  onMounted(() => {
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
  })

  return query
}
