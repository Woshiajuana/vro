import type { DialogProps } from 'element-plus'
import type { Raw } from 'vue'

import type { VroElSkeletonProps } from '../vro-el-skeleton/types'

export interface VroElAsyncDialogProps<Data = any, ComponentProps = any> {
  title?: string

  request?: () => Data | Promise<Data>

  dialogProps?: DialogProps

  is?: Raw<object>

  props?: ComponentProps

  /**
   * 数据属性
   * @default result
   */
  dataProp?: string

  /**
   * 请求属性
   * @default request
   */
  requestProp?: string

  skeletonProps?: Partial<VroElSkeletonProps>
}
