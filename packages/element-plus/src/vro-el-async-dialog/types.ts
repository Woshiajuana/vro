import type { DialogProps } from 'element-plus'
import type { Raw } from 'vue'

import type { VroElSkeletonProps } from '../vro-el-skeleton/types'

export interface VroElAsyncDialogProps<Data = any, ComponentProps = any> {
  title?: string

  request?: () => Data | Promise<Data>

  refresh?: () => void

  is?: Raw<object>

  props?: ComponentProps

  dialogProps?: DialogProps

  skeletonProps?: Partial<VroElSkeletonProps>
}
