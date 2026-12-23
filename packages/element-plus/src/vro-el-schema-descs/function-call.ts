import type { DialogProps } from 'element-plus'
import { markRaw } from 'vue'

import { showVroElAsyncDialog } from '../vro-el-async-dialog'
import {
  showVroElSchemaFormDialog,
  type VroElSchemaFormDialogProps,
} from '../vro-el-schema-form-dialog'
import type { VroElSchemaDescsProps, VroElSchemaDescsSchema } from './types'
import VroElSchemaDescs from './vro-el-schema-descs.vue'

export interface VroElSchemaDescsDialogOptions
  extends Partial<Omit<VroElSchemaDescsProps, 'schema' | 'data'>> {
  /**
   * 透传给 VroElSchemaFormDialog 的属性，不包含 schema。
   */
  dialogProps?: Partial<Omit<VroElSchemaFormDialogProps, 'schema'>>
}

export type VroElSchemaDescsDialog<T = any> = (
  data: T,
  options?: VroElSchemaDescsDialogOptions,
) => Promise<any>

export function createVroElSchemaDescsDialog<T = any>(
  schema: VroElSchemaDescsSchema<T> | ((data: T) => VroElSchemaDescsSchema<T>),
  options: VroElSchemaDescsDialogOptions = {},
): VroElSchemaDescsDialog<T> {
  return (data, opts = {}) => {
    // dialogProps、descProps 均为浅合并，嵌套属性需要整体传入
    const { dialogProps, descProps, itemProps, ...rest } = Object.assign({}, options, opts, {
      dialogProps: { ...options.dialogProps, ...opts.dialogProps },
      descProps: { ...options.descProps, ...opts.descProps },
      itemProps: { ...options.itemProps, ...opts.itemProps },
    })

    return showVroElSchemaFormDialog({
      // 详情场景默认只读，需要确认按钮时通过 dialogProps 打开
      showConfirmButton: false,
      ...dialogProps,
      // 内部 schema 放在最后，避免被 dialogProps 覆盖
      schema: {
        details: {
          is: markRaw(VroElSchemaDescs),
          props: {
            ...rest,
            data,
            schema,
            descProps,
            itemProps,
          },
        },
      },
    })
  }
}

export interface ShowVroElSchemaDescsDialogOptions<Data = any>
  extends Partial<Omit<VroElSchemaDescsProps, 'data'>> {
  /**
   * 标题
   */
  title?: string

  /**
   * 数据
   */
  data?: Data

  /**
   * 请求
   */
  request?: () => Data | Promise<Data>

  /**
   * 弹窗。
   */
  dialogProps?: Partial<DialogProps>
}

export function showVroElSchemaDescsDialog(options: ShowVroElSchemaDescsDialogOptions) {
  const { title, data, request, dialogProps, ...props } = options
  return showVroElAsyncDialog({
    is: markRaw(VroElSchemaDescs),
    title,
    props,
    dialogProps,
    request: async () => {
      const props = { data }
      if (!props.data) {
        props.data = await request?.()
      }
      return props
    },
  })
}
