<template>
  <el-dialog
    class="vro-el-async-dialog"
    v-model="visible"
    :title="dynamicProps?.title"
    destroy-on-close
    append-to-body
    :close-on-click-modal="false"
    v-bind="dynamicProps?.dialogProps"
    @closed="$emit('closed')"
  >
    <template v-if="dynamicProps && data">
      <component
        v-if="dynamicProps.is"
        :is="dynamicProps.is"
        v-bind="data"
        @request="trigger"
        @refresh="dynamicProps.refresh"
        @hide="hide"
      />

      <slot v-bind="data" :hide="hide" :refresh="dynamicProps.refresh" :request="trigger" />
    </template>

    <vro-el-skeleton
      v-else
      :loading="loading"
      :error="error"
      :loading-props="{ type: 'spinner' }"
      v-bind="dynamicProps?.skeletonProps"
      @refresh="trigger"
    />
  </el-dialog>
</template>

<script setup lang="ts">
  import { useTaskVisible } from '@vrojs/use'
  import { ElDialog } from 'element-plus'
  import { onUnmounted, ref } from 'vue'

  import { VroElSkeleton } from '../vro-el-skeleton'
  import { type VroElAsyncDialogProps } from './types'

  defineOptions({ name: 'VroElAsyncDialog', inheritAttrs: false })

  defineEmits<{ (e: 'closed'): void }>()

  const dynamicProps = ref<Partial<VroElAsyncDialogProps>>()

  const { visible, loading, error, data, trigger, show, hide } = useTaskVisible(
    async (options: VroElAsyncDialogProps) => {
      dynamicProps.value = options
      const { request, props = {} } = options
      const res = await request?.()
      return Object.assign({}, props, res)
    },
  )

  onUnmounted(() => {
    console.log('vro-el-async-dialog onBeforeUnmount')
  })

  defineExpose({
    show,
    hide,
  })
</script>
