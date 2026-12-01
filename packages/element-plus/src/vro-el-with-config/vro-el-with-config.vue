<template>
  <ElConfigProvider v-bind="withConfigProps.elConfigProps">
    <VroElConfigProvider v-bind="withConfigProps.vroConfigProps">
      <!-- 1. 传入了 is，渲染动态组件 -->
      <component
        v-if="withConfigProps.is"
        :is="withConfigProps.is"
        v-bind="{ ...withConfigProps.props, ...attrs }"
        ref="refComponent"
      >
        <!-- ✅ 核心：把所有外部传入的插槽，原封不动地透传给内部的动态组件 -->
        <template v-for="(_, name) in $slots" #[name]="slotProps">
          <slot :name="name" v-bind="slotProps ?? {}" />
        </template>
      </component>

      <!-- 2. 没传 is，直接渲染默认插槽 -->
      <slot v-else />
    </VroElConfigProvider>
  </ElConfigProvider>
</template>

<script setup lang="ts">
  import { ElConfigProvider } from 'element-plus'
  import { ref, useAttrs } from 'vue'

  import { VroElConfigProvider } from '../vro-el-config-provider'
  import { vroElWithConfigProps } from './types'

  defineOptions({ name: 'VroElWithConfig', inheritAttrs: false })

  const withConfigProps = defineProps(vroElWithConfigProps)
  const attrs = useAttrs()

  const refComponent = ref<any>()

  // ✅ 保留原来的 Proxy 逻辑，完美暴露内部组件实例
  defineExpose(
    new Proxy(
      {},
      {
        get(_target, prop) {
          return refComponent.value?.[prop]
        },
        has(_target, prop) {
          return refComponent.value ? prop in refComponent.value : false
        },
      },
    ),
  )
</script>
