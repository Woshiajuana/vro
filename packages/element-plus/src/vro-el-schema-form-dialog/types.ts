import type { VroSlot } from '@vrojs/base'
import type { ButtonProps, DialogInstance, DialogProps } from 'element-plus'
import type { CSSProperties, ExtractPropTypes, PropType, Ref } from 'vue'

import {
  type VroElSchemaFormFieldEvent,
  type VroElSchemaFormFormProps,
  type VroElSchemaFormInstance,
  vroElSchemaFormProps,
  type VroElSchemaFormSchema,
  type VroElSchemaFormSlotProps,
} from '../vro-el-schema-form'

export interface VroElSchemaFormDialogRequest {
  (data: any, schema: VroElSchemaFormSchema): Promise<any>
}

export interface VroElSchemaFormDialogContext {
  /** 内部 VroElSchemaForm 的组件实例 Ref */
  schemaFormRef: Ref<VroElSchemaFormInstance | null>
  /** Element Plus ElDialog 的组件实例 Ref */
  dialogRef: Ref<DialogInstance | null>
  /** 弹窗关闭事件 */
  hide: (reason?: unknown) => Promise<void>
}

export type VroElSchemaFormDialogAction = (ctx: VroElSchemaFormDialogContext) => any

export interface VroElSchemaFormDialogEmits {
  'change-field': [payload: VroElSchemaFormFieldEvent]
  'input-field': [payload: VroElSchemaFormFieldEvent]
  cancel: [reason?: any]
  confirm: [data: any]
  closed: []
}

export const vroElSchemaFormDialogProps = {
  ...vroElSchemaFormProps,

  /**
   * 弹窗标题。
   */
  title: String,

  /**
   * 弹窗样式。
   */
  style: {
    type: Object as PropType<CSSProperties>,
    default: () => ({}),
  },

  /**
   * 透传给 ElDialog 的属性。
   */
  dialogProps: {
    type: Object as PropType<DialogProps>,
  },

  /**
   * 确认前的提交请求，返回值会作为 confirm 事件参数。
   */
  request: Function as PropType<VroElSchemaFormDialogRequest>,

  /**
   * 透传给 ElForm 的属性，不包含 model 和 rules。
   */
  formProps: {
    type: Object as PropType<VroElSchemaFormFormProps>,
    default: () => ({
      labelPosition: 'top',
    }),
  },

  /**
   * 是否显示取消按钮。
   */
  showCancelButton: {
    type: Boolean,
    default: true,
  },

  /**
   * 是否显示确认按钮。
   */
  showConfirmButton: {
    type: Boolean,
    default: true,
  },

  /**
   * 取消按钮文本。
   */
  cancelButtonText: String,

  /**
   * 透传给取消按钮 ElButton 的属性。
   */
  cancelButtonProps: {
    type: Object as PropType<Partial<ButtonProps>>,
    default: () => ({}),
  },

  /**
   * 取消按钮自定义处理函数。
   */
  cancelHandler: Function as PropType<VroElSchemaFormDialogAction>,

  /**
   * 确认按钮文本。
   */
  confirmButtonText: String,

  /**
   * 透传给确认按钮 ElButton 的属性。
   */
  confirmButtonProps: {
    type: Object as PropType<Partial<ButtonProps>>,
    default: () => ({}),
  },
}

export type VroElSchemaFormDialogProps = ExtractPropTypes<typeof vroElSchemaFormDialogProps>

export interface VroElSchemaFormDialogSlots {
  /**
   * 透传给内部 VroElSchemaForm 的默认插槽。
   */
  default?: VroSlot

  /**
   * 转发给内部 VroElSchemaForm 的字段插槽。
   */
  [key: string]: ((props: VroElSchemaFormSlotProps) => any) | VroSlot | undefined
}
