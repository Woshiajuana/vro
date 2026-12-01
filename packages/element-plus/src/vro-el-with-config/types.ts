import type { ConfigProviderProps } from 'element-plus'
import type { Component, ExtractPropTypes, PropType } from 'vue'

import type { VroElConfigProviderProps } from '../vro-el-config-provider'

export const vroElWithConfigProps = {
  elConfigProps: {
    type: Object as PropType<Partial<ConfigProviderProps>>,
    default: () => ({}),
  },
  vroConfigProps: {
    type: Object as PropType<Partial<VroElConfigProviderProps>>,
    default: () => ({}),
  },
  is: [String, Object] as PropType<string | Component>,

  /**
   * 透传给 is 对应组件的 props。顶层 attrs 仍会透传，用于兼容旧写法和事件监听。
   */
  props: {
    type: Object as PropType<Record<string, any>>,
    default: () => ({}),
  },
}

export type VroElWithConfigProps = ExtractPropTypes<typeof vroElWithConfigProps>
