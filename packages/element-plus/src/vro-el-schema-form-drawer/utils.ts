import { createFactory } from '@daysnap/utils'

import type { VroElSchemaFormDrawerProps } from './types'

export const [setVroElSchemaFormDrawerOptions, getVroElSchemaFormDrawerOptions] = createFactory<
  Partial<Omit<VroElSchemaFormDrawerProps, 'schema' | 'request'>>
>({})
