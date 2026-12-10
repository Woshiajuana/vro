<template>
  <demo-block title="Hook 调用">
    <el-button type="primary" @click="openHook">打开弹窗</el-button>
    <div class="demo-value">提交结果：{{ result }}</div>
  </demo-block>

  <demo-block title="函数调用 + dialogProps">
    <el-button @click="openFunction">函数式打开</el-button>
  </demo-block>

  <demo-block title="自定义取消 cancelHandler">
    <el-button @click="openWithCancel">打开并拦截取消</el-button>
  </demo-block>
</template>

<script setup lang="ts">
  import { ElMessage, ElMessageBox } from 'element-plus'
  import { ref } from 'vue'

  import type { VroElSchemaFormSchema } from '../../vro-el-schema-form'

  const result = ref<Record<string, any>>({})
  const dialogProps = { width: '600px', top: '8vh' }

  const { trigger: openHookDialog } = useVroElSchemaFormDialog(createSchema, handleRequest, {
    resolveProps: () => ({
      title: 'Hook 编辑用户',
      dialogProps,
    }),
    trigger: () => ElMessage.success('提交成功'),
  })

  const openHook = () => void openHookDialog()

  const openFunction = async () => {
    const data = await showVroElSchemaFormDialog<Record<string, any>>({
      title: '新建用户',
      schema: createSchema(),
      request: handleRequest,
      dialogProps,
    })

    result.value = data
    ElMessage.success('提交成功')
  }

  const openWithCancel = async () => {
    await showVroElSchemaFormDialog<Record<string, any>>({
      title: '自定义取消',
      schema: createSchema(),
      request: handleRequest,
      dialogProps,
      cancelHandler: async ({ hide }) => {
        await ElMessageBox.confirm('确定放弃编辑吗？', '提示', { type: 'warning' })
        await hide('cancel')
      },
    })
  }

  async function handleRequest(data: any) {
    await new Promise((resolve) => setTimeout(resolve, 600))
    return data
  }

  function createSchema(): VroElSchemaFormSchema {
    return {
      username: {
        label: '用户名',
        value: '',
        is: 'ElInput',
        rules: [{ required: true }],
      },
      role: {
        label: '角色',
        value: '',
        is: 'VroElSelect',
        options: [
          { label: '管理员', value: 'admin' },
          { label: '运营', value: 'operator' },
        ],
        rules: [{ required: true }],
      },
    }
  }
</script>

<style lang="scss" scoped>
  .demo-value {
    margin-top: 12px;
    color: var(--van-doc-text-color-2);
    font-size: 14px;
  }
</style>
