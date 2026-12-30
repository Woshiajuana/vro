<template>
  <el-form
    v-bind="elFormProps"
    ref="formRef"
    class="vro-el-schema-form"
    :model="model"
    :rules="rules"
  >
    <el-row :gutter="16" v-bind="rowProps">
      <el-col v-for="(item, key) in metadata" :key="key" v-bind="{ ...colProps, ...item.colProps }">
        <el-form-item
          :label="item.label"
          :prop="key"
          v-bind="{ ...formItemProps, ...item.formItemProps }"
        >
          <template
            v-for="{ source, target } in getSlotEntries(item.itemSlots)"
            #[target]="slotProps"
            :key="target"
          >
            <slot :name="source" v-bind="slotProps ?? {}" :item="item" />
          </template>

          <!-- 拦截以 slot- 开头的字符串 -->
          <slot
            v-if="isString(item.is) && item.is.startsWith('slot-')"
            :name="item.is"
            :item="item"
            :onChange="(val: any) => handleChange(key, val)"
            :onInput="(val: any) => handleInput(key, val)"
          ></slot>

          <component
            v-else
            v-model="item.value"
            v-bind="mapping?.[key]?.props"
            :is="mapping?.[key]?.is"
            ref="componentRefs"
            @change="handleChange(key, $event)"
            @input="handleInput(key, $event)"
          >
            <template
              v-for="{ source, target } in getSlotEntries(item.slots)"
              #[target]="slotProps"
              :key="target"
            >
              <slot :name="source" v-bind="slotProps ?? {}" :item="item" />
            </template>
          </component>
        </el-form-item>
      </el-col>
      <slot></slot>
    </el-row>
  </el-form>
</template>

<script setup lang="ts">
  import banana from '@ajuanjs/banana'
  import { filterEmptyValue, isFunction, isString } from '@daysnap/utils'
  import { getSlotEntries } from '@vrojs/base'
  import { ElCol, ElForm, ElFormItem, ElRow } from 'element-plus'
  import { computed, ref, useTemplateRef, watchEffect } from 'vue'

  import { useLocale } from '../locale'
  import { datePickerValueFormat } from '../utils'
  import { defineVroElSchemaFormFieldTrigger } from './defineVroElSchemaFormFieldTrigger'
  import {
    type VroElSchemaFormEmits,
    vroElSchemaFormProps,
    type VroElSchemaFormSchema,
    type VroElSchemaFormSlots,
  } from './types'
  import { vroElSchemaFormFieldManager } from './vroElSchemaFormFieldManager'

  defineOptions({ name: 'VroElSchemaForm' })

  const emit = defineEmits<VroElSchemaFormEmits>()
  defineSlots<VroElSchemaFormSlots>()
  const props = defineProps(vroElSchemaFormProps)

  const elFormProps = computed(() => {
    return {
      validateOnRuleChange: false,
      ...props.formProps,
    }
  })

  const { locale } = useLocale()

  // 规则
  const rules = ref<Record<string, any>>({})
  const model = ref<Record<string, any>>({})
  const metadata = ref<VroElSchemaFormSchema>({})

  watchEffect(() => {
    const { schema } = props
    metadata.value = {}

    const rawRules: Record<string, any> = {}
    const rawModel: Record<string, any> = {}

    Object.entries(schema).forEach(([key, item]) => {
      // eslint-disable-next-line prefer-const
      let { hidden, value, rules, is } = item

      if (isFunction(hidden)) {
        hidden = hidden(value, item, schema)
      }
      if (!is) {
        hidden = true
      }
      if (!hidden) {
        rawModel[key] = value
        metadata.value[key] = item
      }

      if (isFunction(rules)) {
        rules = rules(value, item, schema)
      }
      rawRules[key] = rules
    })

    Object.assign(model.value, rawModel)
    Object.assign(rules.value, rawRules)
  })

  const mapping = computed(() => {
    return Object.entries(metadata.value).reduce<Record<string, any>>((res, [key, item]) => {
      // eslint-disable-next-line prefer-const
      let { is, options, labelKey, valueKey } = item
      let props = { ...item.props } as Record<string, any>
      if (isString(is)) {
        const data = vroElSchemaFormFieldManager.get(is)
        if (data) {
          const loc = (locale.value.el['schemaForm'] as any)[is] ?? {}

          if (is === 'ElDatePicker') {
            props.valueFormat = props.valueFormat ?? datePickerValueFormat[props.type ?? 'date']
          }
          props = Object.assign(
            {},
            data.props,
            loc,
            filterEmptyValue({ options, labelKey, valueKey }),
            props,
          )

          if (props.disabled) {
            props.placeholder = '-'
            if (is === 'ElDatePicker') {
              props.startPlaceholder = '-'
              props.endPlaceholder = '-'
            }
          }
          is = data.is
        }
      }
      res[key] = { is, props }
      return res
    }, {})
  })

  // 事件
  const handleChange = async (key: string, value: any) => {
    emit('change-field', { key, value })
    await props.schema[key]?.onChange?.(value, props.schema[key], props.schema, formRef.value)
  }
  const handleInput = async (key: string, value: any) => {
    emit('input-field', { key, value })
    await props.schema[key]?.onInput?.(value, props.schema[key], props.schema)
  }

  // 校验
  const componentRefs = useTemplateRef<any[]>('componentRefs')
  const formRef = useTemplateRef('formRef')
  const validate = async () => {
    const instances = componentRefs.value?.filter((item) => isFunction(item.validate)) ?? []
    await Promise.all([formRef.value, ...instances].map((item) => item?.validate()))
  }

  // 获取值 这里返回异步函数 为以后可能会做校验做准备
  const extractValues = async () => {
    const instances = componentRefs.value?.filter((item) => isFunction(item.extractValues)) ?? []
    const results = await Promise.all<Record<string, any>[]>(
      instances.map((item) => item.extractValues()),
    )
    results.push(await banana.extract(props.schema as any))
    return results.filter(Boolean).reduce<Record<string, any>>((res, item) => {
      return { ...res, ...item }
    }, {})
  }

  // 触发执行子组件的 trigger 事件
  const trigger = defineVroElSchemaFormFieldTrigger(async (ctx) => {
    const instances = componentRefs.value?.filter((item) => isFunction(item.trigger)) ?? []
    await Promise.all(instances.map((item) => item.trigger(ctx)))
  })

  defineExpose({
    get elForm() {
      return formRef.value!
    },
    validate,
    resetFields: () => formRef.value?.resetFields(),
    trigger,
    extractValues,
    validateField: async (key: string) => {
      return formRef.value?.validateField(key)
    },
  })
</script>
