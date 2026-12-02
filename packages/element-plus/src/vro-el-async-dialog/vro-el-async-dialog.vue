<template>
  <el-dialog
    class="vro-el-async-dialog"
    v-model="visible"
    :title="dynamicProps?.title"
    destroy-on-close
    append-to-body
    :close-on-click-modal="false"
    v-bind="dynamicProps?.dialogProps"
    @closed="handleClosed"
  >
    <template v-if="dynamicProps && (data || !dynamicProps?.request)">
      <component
        v-if="dynamicProps.is"
        :is="dynamicProps.is"
        v-bind="componentProps"
        @request="dynamicProps.request"
        @refresh="dynamicProps.refresh"
        @hide="hide"
      />

      <slot
        :data="data"
        :hide="hide"
        :refresh="dynamicProps.refresh"
        :request="dynamicProps.request"
      />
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
  import { useAsyncTask } from '@vrojs/use'
  import { ElDialog } from 'element-plus'
  import { computed, onUnmounted, ref } from 'vue'

  import { VroElSkeleton } from '../vro-el-skeleton'
  import { type VroElAsyncDialogProps } from './types'

  defineOptions({ name: 'VroElAsyncDialog', inheritAttrs: false })

  const emit = defineEmits<{ (e: 'closed'): void }>()

  const visible = ref(false)
  const dynamicProps = ref<Partial<VroElAsyncDialogProps>>()

  const componentProps = computed(() => {
    const res: Record<string, any> = {}

    if (dynamicProps.value) {
      const { dataProp = 'result', props } = dynamicProps.value

      Object.assign(res, props)
      if (dataProp) {
        Object.assign(res, { [dataProp]: data.value })
      }
    }

    return res
  })

  const { loading, error, data, trigger } = useAsyncTask(async () => {
    const { request } = dynamicProps.value!
    return await request?.()
  })

  const show = async (options: VroElAsyncDialogProps) => {
    dynamicProps.value = options
    data.value = undefined
    trigger()
    visible.value = true
  }

  const hide = () => (visible.value = false)

  const handleClosed = () => {
    data.value = undefined
    dynamicProps.value = undefined
    emit('closed')
  }

  onUnmounted(() => {
    console.log('vro-el-async-dialog onBeforeUnmount')
  })

  defineExpose({
    show,
    hide,
  })
</script>
