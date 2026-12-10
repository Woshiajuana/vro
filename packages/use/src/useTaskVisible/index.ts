import { type Ref, ref, type ShallowRef, shallowRef } from 'vue'

import { useAsyncTask, type UseAsyncTaskResult } from '../useAsyncTask'

type UseTaskVisibleTask<T extends (...args: any[]) => any> = () => Promise<Awaited<ReturnType<T>>>

export type UseTaskVisibleResult<T extends (...args: any[]) => any> = Omit<
  UseAsyncTaskResult<UseTaskVisibleTask<T>, Awaited<ReturnType<T>> | undefined>,
  'trigger'
> & {
  show: (...args: Parameters<T>) => Promise<void>
  hide: () => void
  trigger: () => Promise<void>
  visible: Ref<boolean>
  payload: ShallowRef<Parameters<T>>
}

export function useTaskVisible<T extends (...args: any[]) => any>(
  task: T,
): UseTaskVisibleResult<T> {
  type Args = Parameters<T>

  const visible = ref(false)
  // 完整参数元组
  const payload: ShallowRef<Args> = shallowRef([] as unknown as Args)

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

  return { ...rest, trigger, show, hide, visible, payload }
}
