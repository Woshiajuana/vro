import { isFunction } from '@daysnap/utils'

import type { VroElSchemaFormNormalizedSchema, VroElSchemaFormSchema } from './types'

export function defineVroElSchemaForm<T extends VroElSchemaFormSchema = VroElSchemaFormSchema>(
  schema: (() => T) | T,
): VroElSchemaFormNormalizedSchema<T> {
  return isFunction(schema) ? schema() : schema
}
