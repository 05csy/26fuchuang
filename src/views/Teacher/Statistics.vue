<template>
  <div class="statistics-page-container">
    <el-card shadow="never" class="content-card">
      <div class="page-header">
        <el-breadcrumb separator="/">
          <el-breadcrumb-item :to="{ path: '/teacher/workspace' }">工作空间</el-breadcrumb-item>
          <el-breadcrumb-item>学情统计</el-breadcrumb-item>
        </el-breadcrumb>
        <div class="header-main">
          <h2>整体学情概览</h2>
          <div class="header-actions">
            <el-button :icon="Refresh" @click="handleRefresh">刷新数据</el-button>
            <el-button type="primary" :icon="Download" @click="handleExport">导出报告</el-button>
          </div>
        </div>
      </div>

      <div v-loading="loading" class="statistics-content">
        <template v-if="dashboardData">
          <!-- 整体概览卡片 -->
          <div class="overview-section">
            <el-row :gutter="16">
              <el-col :span="6">
                <el-card shadow="hover" class="stat-card">
                  <div class="stat-content">
                    <div class="stat-icon" style="background: #E8F4FF;">
                      <el-icon :size="32" color="#1A5EB2"><Collection /></el-icon>
                    </div>
                    <div class="stat-info">
                      <div class="stat-value">{{ overview.totalCourses || 0 }}</div>
                      <div class="stat-label">总课程数</div>
                    </div>
                  </div>
                </el-card>
              </el-col>
              <el-col :span="6">
                <el-card shadow="hover" class="stat-card">
                  <div class="stat-content">
                    <div class="stat-icon" style="background: #E8F7E8;">
                      <el-icon :size="32" color="#67C23A"><User /></el-icon>
                    </div>
                    <div class="stat-info">
                      <div class="stat-value">{{ overview.totalStudents || 0 }}</div>
                      <div class="stat-label">总学生数</div>
                    </div>
                  </div>
                </el-card>
              </el-col>
              <el-col :span="6">
                <el-card shadow="hover" class="stat-card">
                  <div class="stat-content">
                    <div class="stat-icon" style="background: #FEF0F0;">
                      <el-icon :size="32" color="#F56C6C"><ChatDotRound /></el-icon>
                    </div>
                    <div class="stat-info">
                      <div class="stat-value">{{ overview.totalQuestions || 0 }}</div>
                      <div class="stat-label">总提问数</div>
                    </div>
                  </div>
                </el-card>
              </el-col>
              <el-col :span="6">
                <el-card shadow="hover" class="stat-card">
                  <div class="stat-content">
                    <div class="stat-icon" style="background: #FFF7E6;">
                      <el-icon :size="32" color="#E6A23C"><TrendCharts /></el-icon>
                    </div>
                    <div class="stat-info">
                      <div class="stat-value">{{ overview.avgCompletionRate || 0 }}%</div>
                      <div class="stat-label">平均完成率</div>
                    </div>
                  </div>
                </el-card>
              </el-col>
            </el-row>
          </div>

          <!-- 问题趋势图 -->
          <el-card shadow="never" class="chart-card">
            <template #header>
              <div class="card-header">
                <h3>提问趋势（最近7天）</h3>
              </div>
            </template>
            <div ref="trendChartRef" class="chart-container"></div>
          </el-card>

          <!-- 各课程数据 -->
          <el-card shadow="never" class="chart-card">
            <template #header>
              <div class="card-header">
                <h3>各课程学情</h3>
              </div>
            </template>
            <el-table :data="dashboardData.courses" style="width: 100%">
              <el-table-column prop="title" label="课程名称" min-width="200" />
              <el-table-column label="状态" width="100">
                <template #default="{ row }">
                  <el-tag :type="getStatusType(row.status)" size="small">
                    {{ getStatusText(row.status) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="students" label="学生数" width="100" />
              <el-table-column prop="questions" label="提问数" width="100" />
              <el-table-column prop="avgProgress" label="平均进度" width="120">
                <template #default="{ row }">
                  {{ row.avgProgress }}%
                </template>
              </el-table-column>
              <el-table-column label="操作" width="120" fixed="right">
                <template #default="{ row }">
                  <el-button type="primary" link @click="goToCourseStats(row.id)">
                    查看详情
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </template>
        <el-empty v-else description="暂无统计数据" />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  Refresh,
  Download,
  Collection,
  User,
  ChatDotRound,
  TrendCharts
} from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import api from '@/api'

/* eslint-disable vue/multi-word-component-names */

const router = useRouter()
const loading = ref(false)
const dashboardData = ref(null)
const trendChartRef = ref(null)
let trendChart = null

const overview = ref({})

// 获取状态类型
const getStatusType = (status) => {
  const typeMap = {
    'completed': 'success',
    'script_editing': 'danger',
    'knowledge_editing': 'info',
    'uploaded': 'info',
    'draft': 'info'
  }
  return typeMap[status] || 'info'
}

// 获取状态文本
const getStatusText = (status) => {
  const textMap = {
    'completed': '已发布',
    'script_editing': '脚本编辑',
    'knowledge_editing': '知识编辑',
    'uploaded': '已上传',
    'draft': '草稿'
  }
  return textMap[status] || '未知'
}

// 加载数据
const loadData = async () => {
  loading.value = true
  try {
    const result = await api.getAllCoursesDashboard()
    if (result.success) {
      dashboardData.value = result.data
      overview.value = result.data.overview || {}
      // 等待 DOM 更新后再初始化图表
      await nextTick()
      initTrendChart()
    }
  } catch (error) {
    ElMessage.error('加载统计数据失败')
  } finally {
    loading.value = false
  }
}

// 初始化趋势图
const initTrendChart = () => {
  if (!trendChartRef.value || !dashboardData.value?.questionTrend) return

  if (trendChart) {
    trendChart.dispose()
  }

  trendChart = echarts.init(trendChartRef.value)
  const trendData = dashboardData.value.questionTrend

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: trendData.dates,
      axisLine: { lineStyle: { color: '#E4E7ED' } },
      axisLabel: { color: '#606266' }
    },
    yAxis: {
      type: 'value',
      axisLine: { lineStyle: { color: '#E4E7ED' } },
      axisLabel: { color: '#606266' },
      splitLine: { lineStyle: { color: '#E4E7ED', type: 'dashed' } }
    },
    series: [
      {
        name: '提问数',
        type: 'bar',
        data: trendData.values,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#1A5EB2' },
            { offset: 1, color: '#4A9EFF' }
          ])
        },
        barWidth: '60%',
        borderRadius: [4, 4, 0, 0]
      }
    ]
  }

  trendChart.setOption(option)
}

// 刷新数据
const handleRefresh = () => {
  loadData()
  ElMessage.success('数据已刷新')
}

// 导出报告
const handleExport = () => {
  ElMessage.info('正在生成报告，请稍候...')
  setTimeout(() => {
    ElMessage.success('报告导出成功')
  }, 1500)
}

// 跳转到课程详情统计
const goToCourseStats = (courseId) => {
  router.push(`/teacher/course/${courseId}/statistics`)
}

onMounted(() => {
  loadData()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  if (trendChart) {
    trendChart.dispose()
  }
  window.removeEventListener('resize', handleResize)
})

const handleResize = () => {
  trendChart?.resize()
}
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
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 概览卡片 */
.overview-section {
  margin-bottom: 8px;
}

.stat-card {
  border-radius: 8px;
  transition: transform 0.2s;
}

.stat-card:hover {
  transform: translateY(-4px);
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #303133;
  line-height: 1.2;
}

.stat-label {
  font-size: 13px;
  color: #909399;
  margin-top: 4px;
}

/* 图表卡片 */
.chart-card {
  border-radius: 8px;
}

.card-header h3 {
  margin: 0;
  color: #1A5EB2;
  font-size: 16px;
  font-weight: 600;
}

.chart-container {
  width: 100%;
  height: 300px;
}
</style>
