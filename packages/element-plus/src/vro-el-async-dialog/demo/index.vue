<template>
  <demo-block title="基础用法">
    <button @click="handleDialogShow()">打开弹窗</button>
    <button @click="handleFunctionCall()">函数式打开</button>

    <vro-el-async-dialog ref="dialogRef">
      <template #default="{ data }">
        <p>数据 => {{ data }}</p>
      </template>
    </vro-el-async-dialog>
  </demo-block>
</template>

<script setup lang="ts">
  import { sleep } from '@daysnap/utils'
  import { defineComponent, h, markRaw, useTemplateRef } from 'vue'

  import { showVroElAsyncDialog } from '..'

  const dialogRef = useTemplateRef('dialogRef')

  const reqDataInfo = async (data: { size: number }) => {
    await sleep(1000)
    return { ...data }
  }

  const DataView = markRaw(
    defineComponent({
      props: {
        data: Object,
      },
      setup(props) {
        return () => h('p', `数据 => ${JSON.stringify(props.data)}`)
      },
    }),
  )

  const handleDialogShow = () => {
    dialogRef.value?.show({
      title: '组件式弹窗',
      request: () => reqDataInfo({ size: 10 }),
    })
  }

  const handleFunctionCall = () => {
    showVroElAsyncDialog({
      title: '函数式弹窗',
      request: () => reqDataInfo({ size: 20 }),
      is: DataView,
      dataProp: 'data',
    })
  }
</script>
