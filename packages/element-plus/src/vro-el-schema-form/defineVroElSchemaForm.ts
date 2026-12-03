import banana from '@ajuanjs/banana'
import { isFunction } from '@daysnap/utils'

import type { VroElSchemaFormNormalizedSchema, VroElSchemaFormSchema } from './types'

export function defineVroElSchemaForm<T extends VroElSchemaFormSchema = VroElSchemaFormSchema>(
  createSchema: (() => T) | T,
  source?: undefined,
): VroElSchemaFormNormalizedSchema<T>
export function defineVroElSchemaForm<T extends VroElSchemaFormSchema = VroElSchemaFormSchema>(
  createSchema: (() => T) | T,
  source: Record<string, any> | undefined,
): Promise<VroElSchemaFormNormalizedSchema<T>>
export function defineVroElSchemaForm<T extends VroElSchemaFormSchema = VroElSchemaFormSchema>(
  createSchema: (() => T) | T,
  source?: Record<string, any>,
): VroElSchemaFormNormalizedSchema<T> | Promise<VroElSchemaFormNormalizedSchema<T>> {
  const schema = isFunction(createSchema) ? createSchema() : createSchema

  if (source === undefined) {
    return schema
  }

  return (async () => {
    await banana.assign(source, schema as any)
    return schema
  })()
}
