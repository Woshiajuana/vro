import banana from '@ajuanjs/banana'
import { isFunction, isString } from '@daysnap/utils'
import { useAsyncTask, type UseAsyncTaskOptions } from '@vrojs/use'
import { onBeforeMount, reactive, type Ref, useTemplateRef } from 'vue'

import type { VroElSchemaFormInstance } from '.'
import type { VroElSchemaFormNormalizedSchema, VroElSchemaFormSchema } from './types'

export interface UseVroElSchemaFormOptions
  extends Omit<UseAsyncTaskOptions<any>, 'initialValue' | 'initialParams'> {
  source?: Record<string, any>
  instanceRef?: Ref<VroElSchemaFormInstance | undefined> | string
}

type FormResult<D, R> = [R] extends [void] ? D : R

export function useVroElSchemaForm<
  D extends Record<string, any> = any,
  T extends VroElSchemaFormSchema = VroElSchemaFormSchema,
  R = any,
>(
  rawSchema: (() => T) | T,
  task?: (data: D) => Promise<R>,
  options: UseVroElSchemaFormOptions = {},
) {
  const { instanceRef = 'schemaFormRef', source, ...rest } = options
  const schema = reactive<VroElSchemaFormNormalizedSchema<T>>(
    (isFunction(rawSchema) ? rawSchema() : rawSchema) as any,
  )

  const schemaFormRef = isString(instanceRef)
    ? useTemplateRef<VroElSchemaFormInstance>(instanceRef)
    : instanceRef

  const { loading, trigger, error, data } = useAsyncTask(async () => {
    if (!schemaFormRef.value) {
      console.warn('[useVroElSchemaForm] schemaFormRef is not mounted')
      return
    }
    try {
      await schemaFormRef.value.validate()
    } catch {
      throw ''
    }
    const data = (await schemaFormRef.value.extractValues()) as D
    // ✅ 没有 task 时返回表单数据；有 task 时由 task 决定最终返回值
    const result = await task?.(data)
    return (result === undefined ? data : result) as FormResult<D, R>
  }, rest)

  onBeforeMount(async () => {
    if (source) {
      await banana.assign(source, schema as any)
    }
  })

  return {
    data,
    error,
    schema,
    schemaFormRef,
    loading,
    trigger,
  }
}
