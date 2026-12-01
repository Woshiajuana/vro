import banana from '@ajuanjs/banana'
import { ref } from 'vue'

import type {
  VroElSchemaFormNormalizedSchema,
  VroElSchemaFormSchema,
} from '../vro-el-schema-form/types'
import { showVroElSchemaFormDialog } from './function-call'
import type { VroElSchemaFormDialogProps } from './types'

export type VroElSchemaFormDialogPropsConfig = Partial<
  Omit<VroElSchemaFormDialogProps, 'schema' | 'request'>
>

export interface UseVroElSchemaFormDialogOptions<R> {
  trigger?: () => void
  resolveProps?: (item?: R) => VroElSchemaFormDialogPropsConfig
}

export function useVroElSchemaFormDialog<
  R extends Record<string, any>,
  T extends VroElSchemaFormSchema = VroElSchemaFormSchema,
>(
  createSchema: (item?: R) => T | Promise<T>,
  request: (params: any, item?: R) => Promise<any>,
  options: UseVroElSchemaFormDialogOptions<R> = {},
) {
  const schema = ref<VroElSchemaFormNormalizedSchema<T>>()
  const { trigger: onSuccess, resolveProps } = options

  const trigger = async (item?: R, customProps?: VroElSchemaFormDialogPropsConfig) => {
    const rowSchema = await createSchema(item)

    if (item) {
      await banana.assign(item, rowSchema as any)
    }
    schema.value = rowSchema

    await showVroElSchemaFormDialog({
      ...resolveProps?.(item),
      ...customProps,
      schema: schema.value,
      request: (params) => request(params, item),
    })

    onSuccess?.()
  }

  return { schema, trigger }
}

export function createVroElSchemaFormDialog<R extends Record<string, any>>() {
  return function <T extends VroElSchemaFormSchema = VroElSchemaFormSchema>(
    createSchema: (item?: R) => T | Promise<T>,
    request: (params: any, item?: R) => Promise<any>,
    options: UseVroElSchemaFormDialogOptions<R> = {},
  ) {
    return useVroElSchemaFormDialog<R, T>(createSchema, request, options)
  }
}
