import { createFactory } from '@daysnap/utils'

import type { VroElSchemaFormDialogProps } from './types'

export const [setVroElSchemaFormDialogOptions, getVroElSchemaFormDialogOptions] = createFactory<
  Partial<Omit<VroElSchemaFormDialogProps, 'schema' | 'request'>>
>({})
