<template>
  <ElConfigProvider v-bind="elConfigProps">
    <VroElConfigProvider v-bind="vroConfigProps">
      <!-- 1. 传入了 is，渲染动态组件 -->
      <component v-if="props.is" :is="is" v-bind="getComponentProps()" ref="refComponent">
        <!-- ✅ 核心：把所有外部传入的插槽，原封不动地透传给内部的动态组件 -->
        <template v-for="(_, name) in slots" :key="name" #[name]="slotProps">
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
  import { onUnmounted, ref, useAttrs } from 'vue'

  import { VroElConfigProvider } from '../vro-el-config-provider'
  import { vroElWithConfigProps } from './types'

  defineOptions({ name: 'VroElWithConfig', inheritAttrs: false })

  const props = defineProps(vroElWithConfigProps)
  const attrs = useAttrs()
  const slots = defineSlots<Record<string, (props: any) => any>>()

  const refComponent = ref<any>()

  const getComponentProps = () => ({
    ...props.props,
    ...attrs,
  })

  // showComponent 会把 VroElWithConfig 自身的 props 传给 show()，
  // 这里改成透传目标组件真正需要的 props。
  defineExpose(
    new Proxy(
      {},
      {
        get(_target, prop) {
          const instance = refComponent.value
          if (!instance) {
            return undefined
          }
          if (prop === 'show' && typeof instance.show === 'function') {
            return () => instance.show(getComponentProps())
          }
          return instance[prop]
        },
        has(_target, prop) {
          return refComponent.value ? prop in refComponent.value : false
        },
      },
    ),
  )

  onUnmounted(() => {
    console.log('vro-el-with-config onBeforeUnmount')
  })
</script>
