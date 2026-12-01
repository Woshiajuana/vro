import { showComponent } from '@vrojs/base'
import { type AppContext, markRaw } from 'vue'

import VroElWithConfig from '../vro-el-with-config'
import type { VroElAsyncDialogProps } from './types'
import VroElAsyncDialog from './vro-el-async-dialog.vue'

export function showVroElAsyncDialog<T = any>(
  props: Partial<VroElAsyncDialogProps>,
  appContext: AppContext | null = null,
): Promise<T> {
  return showComponent(
    VroElWithConfig,
    {
      is: markRaw(VroElAsyncDialog),
      props,
    },
    {
      appContext,
      destroyHandlers: ['onClosed'],
    },
  )
}
