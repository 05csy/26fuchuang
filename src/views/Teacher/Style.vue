<template>
  <div class="style-page-container">
    <el-card shadow="never" class="content-card">
      <div class="page-header">
        <el-breadcrumb separator="/">
          <el-breadcrumb-item :to="{ path: '/teacher/workspace' }">工作空间</el-breadcrumb-item>
          <el-breadcrumb-item :to="{ path: '/teacher/script' }">脚本编辑</el-breadcrumb-item>
          <el-breadcrumb-item>智课形式配置</el-breadcrumb-item>
        </el-breadcrumb>
        <h2>智课形式配置</h2>
      </div>

      <StyleConfig
        :config="courseStore.courseConfig"
        :loading="courseStore.loading"
        @confirm="handleConfigConfirm"
      />
    </el-card>
  </div>
</template>

<script setup>
/* eslint-disable vue/multi-word-component-names */
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCourseStore } from '@/stores/course'
import { ElMessage } from 'element-plus'
import StyleConfig from '@/components/Teacher/StyleConfig.vue'

const router = useRouter()
const courseStore = useCourseStore()

const handleConfigConfirm = async (config) => {
  try {
    const result = await courseStore.submitConfig(config)
    if (result) {
      ElMessage.success('智课配置提交成功！正在生成视频预览...')
      setTimeout(() => {
        router.push('/teacher/preview')
      }, 1500)
    }
  } catch {
    ElMessage.error('配置提交失败，请重试')
  }
}

onMounted(() => {
  // Load default config if needed
})
</script>

<style scoped>
.style-page-container {
  width: 100%;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 12px 0 0 0;
  color: #1A5EB2;
  font-size: 24px;
  font-weight: 600;
}

.content-card {
  border-radius: 8px;
}
</style>
