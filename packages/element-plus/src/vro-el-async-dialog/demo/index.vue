<template>
  <demo-block title="基础用法">
    <button @click="handleDialogShow()">打开弹窗</button>

    <vro-el-async-dialog ref="dialogRef">
      <template #default="{ data }">
        <p>数据 => {{ data }}</p>
      </template>
    </vro-el-async-dialog>
  </demo-block>
</template>

<script setup lang="ts">
  import { sleep } from '@daysnap/utils'
  import { useTemplateRef } from 'vue'

  const dialogRef = useTemplateRef('dialogRef')

  const reqDataInfo = async (data: { size: number }) => {
    await sleep(1000000)
    return { ...data }
  }

  const handleDialogShow = () => {
    dialogRef.value?.show({
      title: '哈哈哈哈',
      request: () => reqDataInfo({ size: 10 }),
    })
  }
</script>
