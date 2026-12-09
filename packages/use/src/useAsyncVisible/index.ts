import { computed, type ComputedRef, type Ref, ref, type ShallowRef, shallowRef } from 'vue'

import { useAsyncTask, type UseAsyncTaskResult } from '../useAsyncTask'

/** 取参数元组的第一个类型；无参 task 则为 undefined */
type FirstArg<T extends readonly any[]> = T extends [infer P, ...any[]] ? P : undefined

type UseAsyncVisibleTask<T extends (...args: any[]) => any> = () => Promise<Awaited<ReturnType<T>>>

export type UseAsyncVisibleResult<T extends (...args: any[]) => any> = Omit<
  UseAsyncTaskResult<UseAsyncVisibleTask<T>, Awaited<ReturnType<T>> | undefined>,
  'trigger'
> & {
  show: (...args: Parameters<T>) => Promise<void>
  hide: () => void
  trigger: () => Promise<void>
  visible: Ref<boolean>
  payload: ShallowRef<Parameters<T>>
  param: ComputedRef<FirstArg<Parameters<T>>>
}

export function useAsyncVisible<T extends (...args: any[]) => any>(
  task: T,
): UseAsyncVisibleResult<T> {
  type Args = Parameters<T>
  type First = FirstArg<Args>

  const visible = ref(false)
  // 完整参数元组
  const payload: ShallowRef<Args> = shallowRef([] as unknown as Args)
  // 第一个参数（派生，不额外存状态）
  const param = computed<First>(() => payload.value[0] as First)

  const { trigger, ...rest } = useAsyncTask(
    async (): Promise<Awaited<ReturnType<T>>> => task(...payload.value),
  )

  const hide = () => {
    visible.value = false
  }

  const show = (...args: Args) => {
    visible.value = true
    payload.value = args
    return trigger()
  }

  return { ...rest, trigger, show, hide, visible, payload, param }
}
