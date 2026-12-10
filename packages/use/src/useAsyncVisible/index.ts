import { type Ref, ref } from 'vue'

export interface UseAsyncVisibleOptions<P = undefined, R = any> {
  beforeShow?: (options: P) => void | Promise<void>
  beforeHide?: (reason: any) => void | Promise<void>
  beforeConfirm?: (...args: any[]) => R | Promise<R>
}

export interface UseAsyncVisibleDeferred<R = any> {
  resolve: (value: R | PromiseLike<R>) => void
  reject: (reason?: unknown) => void
}

export function useAsyncVisible<P = undefined, R = any>(
  options: UseAsyncVisibleOptions<P, R> = {},
) {
  const { beforeShow, beforeHide, beforeConfirm } = options

  const visible = ref(false)

  // 内部保存的载荷，类型为 P
  const payload = ref<P>() as Ref<P>

  let deferred: UseAsyncVisibleDeferred<R> | null = null

  // ✅ 核心：利用条件类型严格限制参数个数
  // 如果 P 是 undefined，则参数为空数组 []；否则参数必须是 [P]
  const show = async (...args: P extends undefined ? [] : [P]): Promise<R> => {
    payload.value = args[0] as P

    await beforeShow?.(payload.value)
    return new Promise<R>((resolve, reject) => {
      deferred = { resolve, reject }
      visible.value = true
    })
  }

  const hide = async (reason: unknown = 'cancel') => {
    await beforeHide?.(reason)

    deferred?.reject(reason)
    deferred = null
    visible.value = false
  }

  const confirm = async (value: R) => {
    await beforeConfirm?.(value)

    deferred?.resolve(value)
    deferred = null
    visible.value = false
  }

  return {
    visible,
    payload,
    show,
    hide,
    confirm,
  }
}
