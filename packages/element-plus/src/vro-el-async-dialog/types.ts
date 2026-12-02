import type { DialogProps } from 'element-plus'
import type { Raw } from 'vue'

import type { VroElSkeletonProps } from '../vro-el-skeleton/types'

export interface VroElAsyncDialogProps<Data = any, ComponentProps = any> {
  title?: string

  request?: () => Data | Promise<Data>

  refresh?: () => void

  dialogProps?: DialogProps

  is?: Raw<object>

  props?: ComponentProps

  /**
   * 数据属性
   * @default result
   */
  dataProp?: string

  skeletonProps?: Partial<VroElSkeletonProps>
}
