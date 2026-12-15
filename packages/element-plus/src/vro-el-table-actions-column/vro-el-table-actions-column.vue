<template>
  <el-table-column v-if="hasActions" v-bind="tableColumnProps" class="vro-el-table-actions-column">
    <template #default="scope">
      <slot v-bind="scope">
        <el-button
          v-for="(item, index) in getVisibleActions(actions, scope.row, scope.$index)"
          :key="getActionKey(item, index)"
          v-bind="item.buttonProps"
          :loading="getActionLoading(item, scope.$index, index)"
          @click.stop="handleAction(item, scope.row, scope.$index, index)"
        >
          {{ item.label }}
        </el-button>

        <el-dropdown
          v-if="getVisibleActions(moreActions, scope.row, scope.$index).length"
          :trigger="moreTrigger"
        >
          <el-button v-bind="moreButtonProps">
            {{ moreActionText }}
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item
                v-for="(item, index) in getVisibleActions(moreActions, scope.row, scope.$index)"
                :key="getActionKey(item, index)"
                :class="[
                  'vro-el-table-actions-column-dropdown-action',
                  item.buttonProps?.type && `is-${item.buttonProps.type}`,
                ]"
                :icon="item.buttonProps?.icon"
                :disabled="
                  item.buttonProps?.disabled || getActionLoading(item, scope.$index, index)
                "
                @click.stop="handleAction(item, scope.row, scope.$index, index)"
              >
                {{ item.label }}
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </slot>
    </template>
  </el-table-column>
</template>

<script setup lang="ts">
  import { isFunction, isPromiseLike, pick, typedKeys } from '@daysnap/utils'
  import { ElButton, ElDropdown, ElDropdownItem, ElDropdownMenu, ElTableColumn } from 'element-plus'
  import { computed, reactive } from 'vue'

  import { useLocale } from '../locale'
  import { elTableColumnProps } from '../utils'
  import {
    type VroElTableActionsColumnAction,
    type VroElTableActionsColumnActions,
    vroElTableActionsColumnProps,
    type VroElTableActionsColumnSlots,
  } from './types'

  defineOptions({ name: 'VroElTableActionsColumn' })

  const props = defineProps(vroElTableActionsColumnProps)
  const slots = defineSlots<VroElTableActionsColumnSlots>()

  const { t } = useLocale()

  const tableColumnProps = computed(() => {
    const res = pick(props, typedKeys(elTableColumnProps))
    return {
      ...res,
      label: props.label ?? t('tableActionsColumn.label'),
      className: [`vro-el-table-actions-column-cell`, res.className].filter(Boolean).join(' '),
    }
  })

  const moreActionText = computed(() => props.moreText ?? t('tableActionsColumn.moreText'))
  const loadingActionMap = reactive(new Map<string | number, boolean>())

  const hasActions = computed(() => {
    const { actions, moreActions } = props

    if (slots.default) {
      return true
    }
    if (isFunction(actions) || isFunction(moreActions)) {
      return true
    }
    return actions.find(Boolean) || moreActions.find(Boolean)
  })

  const getVisibleActions = (actions: VroElTableActionsColumnActions, row: any, index: number) => {
    const actionList = isFunction(actions) ? actions(row, index) : actions

    // 数组元素可能是工厂函数，先统一展开成操作项
    return actionList
      .map((action) => (isFunction(action) ? action(row, index) : action))
      .filter((action) => {
        if (!action) {
          return false
        }
        return !(isFunction(action!.hidden) ? action.hidden(row, index) : action.hidden)
      }) as VroElTableActionsColumnAction[]
  }

  const getActionKey = (action: VroElTableActionsColumnAction, index: number) => {
    return action.key ?? `${index}-${action.label}`
  }

  const getActionLoading = (
    action: VroElTableActionsColumnAction,
    rowIndex: number,
    actionIndex: number,
  ) => {
    return !!loadingActionMap.get(`${rowIndex}-${getActionKey(action, actionIndex)}`)
  }

  const setActionLoading = (
    action: VroElTableActionsColumnAction,
    rowIndex: number,
    actionIndex: number,
    loading: boolean,
  ) => {
    loadingActionMap.set(`${rowIndex}-${getActionKey(action, actionIndex)}`, loading)
  }

  const handleAction = async (
    action: VroElTableActionsColumnAction,
    row: any,
    rowIndex: number,
    actionIndex: number,
  ) => {
    const result = action.onAction?.(row, rowIndex)

    const showLoading = action.buttonProps?.icon && isPromiseLike(result)
    if (showLoading) {
      setActionLoading(action, rowIndex, actionIndex, true)
    }

    try {
      if (isPromiseLike(result)) {
        await result
      }
    } finally {
      if (showLoading) {
        setActionLoading(action, rowIndex, actionIndex, false)
      }
    }
  }
</script>
