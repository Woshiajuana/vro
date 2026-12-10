<template>
  <el-dialog
    v-model="visible"
    ref="dialogRef"
    class="vro-el-schema-form-dialog"
    :title="resolvedProps.title"
    destroy-on-close
    append-to-body
    :close-on-click-modal="false"
    :style="resolvedProps.style"
    v-bind="resolvedProps.dialogProps"
    @close="hide('cancel:close')"
    @closed="emit('closed')"
    @opened="resetScrollTop"
  >
    <p>1</p>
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
      <div class="dialog-footer">
        <el-button
          v-if="resolvedProps.showCancelButton"
          v-bind="resolvedProps.cancelButtonProps"
          @click="handleCancel"
        >
          {{ resolvedProps.cancelButtonText || t('schemaFormDialog.cancelText') }}
        </el-button>
        <el-button
          v-if="resolvedProps.showConfirmButton"
          type="primary"
          v-bind="resolvedProps.confirmButtonProps"
          :loading="loading"
          @click="handleSubmit"
        >
          {{ resolvedProps.confirmButtonText || t('schemaFormDialog.confirmText') }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
  import { pick, typedKeys } from '@daysnap/utils'
  import { useAsyncTask, useAsyncVisible } from '@vrojs/use'
  import type { DialogInstance } from 'element-plus'
  import { ElButton, ElDialog } from 'element-plus'
  import { computed, onUnmounted, provide, useTemplateRef } from 'vue'

  import { useLocale } from '../locale'
  import {
    VroElSchemaForm,
    type VroElSchemaFormInstance,
    vroElSchemaFormProps,
  } from '../vro-el-schema-form'
  import { vroElSchemaFormDialogInjectionKey } from './injection'
  import {
    type VroElSchemaFormDialogEmits,
    type VroElSchemaFormDialogProps,
    vroElSchemaFormDialogProps,
    type VroElSchemaFormDialogSlots,
  } from './types'
  import { getVroElSchemaFormDialogOptions } from './utils'

  defineOptions({ name: 'VroElSchemaFormDialog' })

  const emit = defineEmits<VroElSchemaFormDialogEmits>()
  const slots = defineSlots<VroElSchemaFormDialogSlots>()
  const props = defineProps(vroElSchemaFormDialogProps)
  const { t } = useLocale()

  const { show, hide, confirm, visible, payload } = useAsyncVisible<
    Partial<VroElSchemaFormDialogProps>
  >({
    beforeHide: (reason) => emit('cancel', reason),
    beforeConfirm: (data) => emit('confirm', data),
  })

  const forwardedSlotNames = computed<string[]>(() => {
    return Object.keys(slots).filter((name) => name !== 'default')
  })

  const resolvedProps = computed<VroElSchemaFormDialogProps>(() => {
    return Object.assign({}, props, getVroElSchemaFormDialogOptions(), payload.value)
  })

  const schemaFormProps = computed(() => {
    return pick(resolvedProps.value, typedKeys(vroElSchemaFormProps))
  })

  const dialogRef = useTemplateRef<DialogInstance>('dialogRef')
  const resetScrollTop = () => {
    const el = dialogRef.value?.$el
    const root = el instanceof Element ? el : undefined
    const body = root?.querySelector('.el-dialog__body') as HTMLElement | null
    body?.scrollTo({ top: 0 })
  }

  const schemaFormRef = useTemplateRef<VroElSchemaFormInstance>('schemaFormRef')

  const handleCancel = async () => {
    if (resolvedProps.value.cancelHandler) {
      await resolvedProps.value.cancelHandler({
        schemaFormRef,
        dialogRef,
        hide,
      })
      return
    }

    dialogRef.value?.handleClose()
  }

  const { loading, trigger: handleSubmit } = useAsyncTask(
    async () => {
      if (!schemaFormRef.value) {
        throw new Error('not found VroElSchemaForm')
      }

      // 表单校验
      await schemaFormRef.value.validate().catch(() => {
        throw 'cancel: validate failed'
      })

      // 执行触发事件（允许内部拦截）
      let isBlock = false
      await schemaFormRef.value.trigger({
        confirm,
        hide,
        block: () => {
          isBlock = true
        },
      })

      // 若未被拦截且弹窗仍处于打开状态
      if (visible.value && !isBlock) {
        const data = await schemaFormRef.value.extractValues()
        // 调用配置的请求并处理结果
        const result =
          (await resolvedProps.value.request?.(data, resolvedProps.value.schema)) ?? data

        confirm(result)
      }
    },
    {
      throwError: true,
    },
  )

  provide(vroElSchemaFormDialogInjectionKey, {
    confirm,
    hide,
  })

  onUnmounted(() => {
    console.log('vro-el-form-dialog onBeforeUnmount')
  })

  defineExpose({
    get elDialog() {
      return dialogRef.value!
    },
    get vroElSchemaForm() {
      return schemaFormRef.value!
    },
    show,
    hide,
  })
</script>
