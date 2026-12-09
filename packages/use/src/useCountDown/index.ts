import { onUnmounted, ref } from 'vue'

export interface UseCountDownOptions {
  /**
   * 每次倒计时值变化时触发，包括初始值和最终的 0
   */
  onChange?: (count: number) => void

  /**
   * 倒计时结束时触发
   */
  onFinish?: () => void
}

export function useCountDown(start: number = 60, options: UseCountDownOptions = {}) {
  const countRef = ref(0)
  let timer: ReturnType<typeof setTimeout> | null = null

  const stop = () => {
    if (timer) {
      clearTimeout(timer)
      timer = null
    }
  }

  const trigger = (st: number = start) => {
    stop()

    const loop = (count: number) => {
      count = Math.max(count, 0)

      countRef.value = count
      options.onChange?.(count)

      if (count <= 0) {
        options.onFinish?.()
        return
      }
      timer = setTimeout(loop, 1000, count - 1)
    }
    loop(st)
  }

  onUnmounted(() => {
    stop()
  })

  return [countRef, trigger, stop] as const
}
