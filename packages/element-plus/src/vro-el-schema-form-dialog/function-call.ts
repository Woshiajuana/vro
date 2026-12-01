import { showComponent } from '@vrojs/base'
import { type AppContext, markRaw } from 'vue'

import VroElWithConfig from '../vro-el-with-config'
import type { VroElSchemaFormDialogProps } from './types'
import VroElSchemaFormDialog from './vro-el-schema-form-dialog.vue'

export function showVroElSchemaFormDialog<T = any>(
  props: Partial<VroElSchemaFormDialogProps>,
  appContext: AppContext | null = null,
): Promise<T> {
  return showComponent(
    VroElWithConfig,
    {
      is: markRaw(VroElSchemaFormDialog),
      props,
    },
    {
      appContext,
      destroyHandlers: ['onClosed'],
    },
  )
}
