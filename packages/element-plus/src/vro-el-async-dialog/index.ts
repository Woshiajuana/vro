import { withInstall } from '@vrojs/base'

import Component from './vro-el-async-dialog.vue'

export * from './function-call'
export * from './types'

export const VroElAsyncDialog = withInstall<typeof Component>(Component)
export default VroElAsyncDialog

export type VroElAsyncDialogInstance = InstanceType<typeof VroElAsyncDialog>

declare module 'vue' {
  export interface GlobalComponents {
    VroElAsyncDialog: typeof VroElAsyncDialog
  }
}
