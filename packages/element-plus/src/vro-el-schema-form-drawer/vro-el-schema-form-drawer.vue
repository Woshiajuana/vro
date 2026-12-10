<template>
  <el-drawer
    v-model="visible"
    ref="drawerRef"
    class="vro-el-schema-form-drawer"
    :title="resolvedProps.title"
    :direction="resolvedProps.direction"
    :size="resolvedProps.size"
    :with-header="resolvedProps.withHeader"
    destroy-on-close
    append-to-body
    :close-on-click-modal="false"
    :style="resolvedProps.style"
    v-bind="resolvedProps.drawerProps"
    @close="hide('cancel:close')"
    @closed="emit('closed')"
    @opened="resetScrollTop"
  >
    <vro-el-schema-form
      v-bind="schemaFormProps"
      ref="schemaFormRef"
      @change-field="emit('change-field', $event)"
      @input-field="emit('input-field', $event)"
      @submit.prevent="handleSubmit()"
    >
      <template v-for="name in forwardedSlotNames" #[name]="slotProps" :key="name">
        <slot :name="name" v-bind="slotProps ?? {}" />
      </template>

      <slot></slot>
    </vro-el-schema-form>

    <template v-if="resolvedProps.showCancelButton || resolvedProps.showConfirmButton" #footer>
      <div class="vro-el-schema-form-drawer-footer">
        <el-button
          v-if="resolvedProps.showCancelButton"
          v-bind="resolvedProps.cancelButtonProps"
          @click="handleCancel"
        >
          {{ resolvedProps.cancelButtonText || t('schemaFormDrawer.cancelText') }}
        </el-button>
        <el-button
          v-if="resolvedProps.showConfirmButton"
          type="primary"
          v-bind="resolvedProps.confirmButtonProps"
          :loading="loading"
          @click="handleSubmit"
        >
          {{ resolvedProps.confirmButtonText || t('schemaFormDrawer.confirmText') }}
        </el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup lang="ts">
  import { pick, typedKeys } from '@daysnap/utils'
  import { useAsyncTask, useAsyncVisible } from '@vrojs/use'
  import type { DrawerInstance } from 'element-plus'
  import { ElButton, ElDrawer } from 'element-plus'
  import { computed, provide, useTemplateRef } from 'vue'

  import { useLocale } from '../locale'
  import {
    VroElSchemaForm,
    type VroElSchemaFormInstance,
    vroElSchemaFormProps,
  } from '../vro-el-schema-form'
  import { vroElSchemaFormDrawerInjectionKey } from './injection'
  import type {
    VroElSchemaFormDrawerEmits,
    VroElSchemaFormDrawerProps,
    VroElSchemaFormDrawerSlots,
  } from './types'
  import { vroElSchemaFormDrawerProps } from './types'
  import { getVroElSchemaFormDrawerOptions } from './utils'

  defineOptions({ name: 'VroElSchemaFormDrawer' })

  const emit = defineEmits<VroElSchemaFormDrawerEmits>()
  const slots = defineSlots<VroElSchemaFormDrawerSlots>()
  const props = defineProps(vroElSchemaFormDrawerProps)
  const { t } = useLocale()

  const { show, hide, confirm, visible, payload } = useAsyncVisible<
    Partial<VroElSchemaFormDrawerProps>
  >({
    beforeHide: (reason) => emit('cancel', reason),
    beforeConfirm: (data) => emit('confirm', data),
  })

  const forwardedSlotNames = computed<string[]>(() => {
    return Object.keys(slots).filter((name) => name !== 'default')
  })

  const resolvedProps = computed<VroElSchemaFormDrawerProps>(() => {
    return Object.assign({}, props, getVroElSchemaFormDrawerOptions(), payload.value)
  })

  const schemaFormProps = computed(() => {
    return pick(resolvedProps.value, typedKeys(vroElSchemaFormProps))
  })

  const drawerRef = useTemplateRef<DrawerInstance>('drawerRef')
  const resetScrollTop = () => {
    const el = drawerRef.value?.$el
    const root = el instanceof Element ? el : undefined
    const body = root?.querySelector('.el-drawer__body') as HTMLElement | null
    body?.scrollTo({ top: 0 })
  }

  const schemaFormRef = useTemplateRef<VroElSchemaFormInstance>('schemaFormRef')

  const handleCancel = async () => {
    if (resolvedProps.value.cancelHandler) {
      await resolvedProps.value.cancelHandler({
        schemaFormRef,
        drawerRef,
        hide,
      })
      return
    }

    drawerRef.value?.handleClose()
  }

  const { loading, trigger: handleSubmit } = useAsyncTask(
    async () => {
      if (!schemaFormRef.value) {
        throw new Error('not found VroElSchemaForm')
      }

      await schemaFormRef.value.validate().catch(() => {
        throw 'cancel: validate failed'
      })

      let isBlock = false
      await schemaFormRef.value.trigger({
        confirm,
        hide,
        block: () => {
          isBlock = true
        },
      })

      if (visible.value && !isBlock) {
        const data = await schemaFormRef.value.extractValues()
        const result =
          (await resolvedProps.value.request?.(data, resolvedProps.value.schema)) ?? data

        confirm(result)
      }
    },
    {
      throwError: true,
    },
  )

  provide(vroElSchemaFormDrawerInjectionKey, {
    confirm,
    hide,
  })

  defineExpose({
    get elDrawer() {
      return drawerRef.value!
    },
    get vroElSchemaForm() {
      return schemaFormRef.value!
    },
    show,
    hide,
  })
</script>
