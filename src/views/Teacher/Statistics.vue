<template>
  <div class="statistics-page-container">
    <el-card shadow="never" class="content-card">
      <div class="page-header">
        <el-breadcrumb separator="/">
          <el-breadcrumb-item :to="{ path: '/teacher/workspace' }">工作空间</el-breadcrumb-item>
          <el-breadcrumb-item>统计看板</el-breadcrumb-item>
        </el-breadcrumb>
        <div class="header-main">
          <h2>课程统计分析</h2>
          <div class="header-actions">
            <el-button :icon="Refresh" @click="handleRefresh">刷新数据</el-button>
            <el-button type="primary" :icon="Download" @click="handleExport">导出报告</el-button>
          </div>
        </div>
      </div>

      <div v-loading="courseStore.loading" class="statistics-content">
        <Dashboard
          v-if="dashboardData"
          :data="dashboardData"
        />
        <el-empty v-else description="暂无统计数据，请先完成课程提交" />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useCourseStore } from '@/stores/course'
import { ElMessage } from 'element-plus'
import { Refresh, Download } from '@element-plus/icons-vue'
import Dashboard from '@/components/Teacher/Dashboard.vue'

/* eslint-disable vue/multi-word-component-names */

const courseStore = useCourseStore()
const dashboardData = ref(null)

// 刷新数据
const handleRefresh = async () => {
  const result = await courseStore.fetchDashboardData()
  if (result) {
    dashboardData.value = result.data
    ElMessage.success('数据已刷新')
  }
}

// 导出报告
const handleExport = () => {
  ElMessage.success('正在生成报告，请稍候...')
  // 模拟导出
  setTimeout(() => {
    ElMessage.success('报告导出成功')
  }, 1500)
}

onMounted(async () => {
  const result = await courseStore.fetchDashboardData()
  if (result) {
    dashboardData.value = result.data
  }
})
</script>

<style scoped>
.statistics-page-container {
  width: 100%;
  height: calc(100vh - 120px);
}

.content-card {
  border-radius: 8px;
  height: 100%;
  overflow-y: auto;
}

.page-header {
  margin-bottom: 24px;
}

.header-main {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
}

.header-main h2 {
  margin: 0;
  color: #1A5EB2;
  font-size: 24px;
  font-weight: 600;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.statistics-content {
  min-height: 400px;
}
</style>
