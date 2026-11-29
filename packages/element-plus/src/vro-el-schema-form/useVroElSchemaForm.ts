import banana from '@ajuanjs/banana'
import { isFunction, isString } from '@daysnap/utils'
import { useAsyncTask, type UseAsyncTaskOptions } from '@vrojs/use'
import { onBeforeMount, reactive, type Ref, useTemplateRef } from 'vue'

import type { VroElSchemaFormInstance } from '.'
import type { VroElSchemaFormSchema, VroElSchemaFormSchemaFieldBase } from './types'

export interface UseVroElSchemaFormOptions
  extends Omit<UseAsyncTaskOptions<any>, 'initialValue' | 'initialParams'> {
  source?: Record<string, any>
  instanceRef?: Ref<VroElSchemaFormInstance | undefined> | string
}

export type UseVroElSchemaFormSchema<TSchema extends VroElSchemaFormSchema> = {
  [K in keyof TSchema]: VroElSchemaFormSchemaFieldBase
}

export function useVroElSchemaForm<
  D extends Record<string, any> = any,
  T extends VroElSchemaFormSchema = VroElSchemaFormSchema,
>(
  rawSchema: (() => T) | T,
  task?: (data: D) => Promise<void>,
  options: UseVroElSchemaFormOptions = {},
) {
  const { instanceRef = 'schemaFormRef', source, ...rest } = options
  const schema = reactive<UseVroElSchemaFormSchema<T>>(
    (isFunction(rawSchema) ? rawSchema() : rawSchema) as any,
  )

  const schemaFormRef = isString(instanceRef)
    ? useTemplateRef<VroElSchemaFormInstance>(instanceRef)
    : instanceRef

  const { loading, trigger, error, data } = useAsyncTask(async () => {
    if (!schemaFormRef.value) {
      return
    }
    try {
      await schemaFormRef.value.validate()
    } catch {
      throw ''
    }
    const data = (await schemaFormRef.value.extractValues()) as D
    await task?.(data)
    return data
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
