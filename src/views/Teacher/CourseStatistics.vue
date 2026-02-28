<template>
  <div class="course-statistics-page">
    <!-- 页面标题区 -->
    <div class="page-header">
      <el-button :icon="ArrowLeft" @click="goBack" circle class="back-btn" />
      <h2>{{ courseTitle }} - 学情统计</h2>
      <div class="header-actions">
        <el-button :icon="Refresh" @click="handleRefresh">刷新</el-button>
      </div>
    </div>

    <!-- 内容区 -->
    <div v-loading="loading" class="content-area">
      <template v-if="dashboardData">
        <!-- 无数据提示 -->
        <div v-if="!dashboardData.hasData" class="no-data-state">
          <el-empty description="课程刚发布，暂无学生学习数据">
            <template #image>
              <el-icon :size="80" color="#C0C4CC"><DataAnalysis /></el-icon>
            </template>
            <p class="no-data-tip">学生开始学习后，这里将显示学习统计数据</p>
          </el-empty>
        </div>

        <!-- 有数据时显示内容 -->
        <template v-else>
        <!-- 概览卡片 -->
        <div class="overview-section">
          <el-row :gutter="16">
            <el-col :span="6">
              <el-card shadow="hover" class="stat-card">
                <div class="stat-content">
                  <div class="stat-icon" style="background: #E8F4FF;">
                    <el-icon :size="28" color="#1A5EB2"><User /></el-icon>
                  </div>
                  <div class="stat-info">
                    <div class="stat-value">{{ overview.totalStudents }}</div>
                    <div class="stat-label">学习人数</div>
                  </div>
                </div>
              </el-card>
            </el-col>
            <el-col :span="6">
              <el-card shadow="hover" class="stat-card">
                <div class="stat-content">
                  <div class="stat-icon" style="background: #E8F7E8;">
                    <el-icon :size="28" color="#67C23A"><UserFilled /></el-icon>
                  </div>
                  <div class="stat-info">
                    <div class="stat-value">{{ overview.activeStudents }}</div>
                    <div class="stat-label">活跃学生</div>
                  </div>
                </div>
              </el-card>
            </el-col>
            <el-col :span="6">
              <el-card shadow="hover" class="stat-card">
                <div class="stat-content">
                  <div class="stat-icon" style="background: #FEF0F0;">
                    <el-icon :size="28" color="#F56C6C"><ChatDotRound /></el-icon>
                  </div>
                  <div class="stat-info">
                    <div class="stat-value">{{ overview.totalQuestions }}</div>
                    <div class="stat-label">提问总数</div>
                  </div>
                </div>
              </el-card>
            </el-col>
            <el-col :span="6">
              <el-card shadow="hover" class="stat-card">
                <div class="stat-content">
                  <div class="stat-icon" style="background: #FFF7E6;">
                    <el-icon :size="28" color="#E6A23C"><TrendCharts /></el-icon>
                  </div>
                  <div class="stat-info">
                    <div class="stat-value">{{ overview.avgProgress }}%</div>
                    <div class="stat-label">平均进度</div>
                  </div>
                </div>
              </el-card>
            </el-col>
          </el-row>
        </div>

        <!-- 图表区 -->
        <el-row :gutter="16">
          <!-- 问题趋势 -->
          <el-col :span="12">
            <el-card shadow="never" class="chart-card">
              <template #header>
                <div class="card-header"><h3>问题趋势</h3></div>
              </template>
              <div ref="trendChartRef" class="chart-container"></div>
            </el-card>
          </el-col>

          <!-- 知识点热度 -->
          <el-col :span="12">
            <el-card shadow="never" class="chart-card">
              <template #header>
                <div class="card-header"><h3>知识点热度</h3></div>
              </template>
              <div ref="heatmapChartRef" class="chart-container"></div>
            </el-card>
          </el-col>
        </el-row>

        <!-- 高频关键词 -->
        <el-card shadow="never" class="chart-card">
          <template #header>
            <div class="card-header"><h3>高频关键词</h3></div>
          </template>
          <div class="word-cloud">
            <el-tag
              v-for="word in wordCloud"
              :key="word.word"
              :size="getTagSize(word.weight)"
              :type="getTagType(word.weight)"
              class="word-tag"
              effect="plain"
            >
              {{ word.word }}
            </el-tag>
          </div>
        </el-card>
        </template>
      </template>
      <el-empty v-else description="暂无统计数据" />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  ArrowLeft,
  Refresh,
  User,
  UserFilled,
  ChatDotRound,
  TrendCharts,
  DataAnalysis
} from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import api from '@/api'

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const dashboardData = ref(null)
const courseTitle = ref('')
const trendChartRef = ref(null)
const heatmapChartRef = ref(null)
let trendChart = null
let heatmapChart = null

const overview = ref({})
const wordCloud = ref([])

const getTagSize = (weight) => {
  if (weight >= 90) return 'large'
  if (weight >= 70) return 'default'
  return 'small'
}

const getTagType = (weight) => {
  if (weight >= 90) return 'danger'
  if (weight >= 70) return 'warning'
  if (weight >= 50) return 'success'
  return 'info'
}

const loadData = async () => {
  loading.value = true
  try {
    const result = await api.getDashboardData(route.params.id)
    if (result.success && result.data) {
      dashboardData.value = result.data
      courseTitle.value = result.data.courseTitle || '课程'
      overview.value = result.data.overview || {
        totalStudents: 0,
        activeStudents: 0,
        totalQuestions: 0,
        avgProgress: 0,
        completionRate: 0
      }
      wordCloud.value = result.data.wordCloud || []

      // 如果没有数据，显示提示信息
      if (result.data.message && !result.data.hasData) {
        ElMessage.info(result.data.message)
      }

      // 等待 DOM 更新后再初始化图表
      await nextTick()
      initCharts()
    }
  } catch (error) {
    ElMessage.error('加载统计数据失败')
  } finally {
    loading.value = false
  }
}

const initCharts = () => {
  initTrendChart()
  initHeatmapChart()
}

const initTrendChart = () => {
  if (!trendChartRef.value || !dashboardData.value?.questionTrend) return

  if (trendChart) trendChart.dispose()

  trendChart = echarts.init(trendChartRef.value)
  const trendData = dashboardData.value.questionTrend

  // 如果没有数据，显示空状态
  if (!trendData.dates || trendData.dates.length === 0) {
    trendChart.setOption({
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', data: [] },
      yAxis: { type: 'value' },
      series: []
    })
    return
  }

  trendChart.setOption({
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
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
    series: [{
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
    }]
  })
}

const initHeatmapChart = () => {
  if (!heatmapChartRef.value || !dashboardData.value?.knowledgeHeatmap) return

  if (heatmapChart) heatmapChart.dispose()

  heatmapChart = echarts.init(heatmapChartRef.value)
  const heatmapData = dashboardData.value.knowledgeHeatmap

  // 如果没有数据，显示空状态
  if (!heatmapData || heatmapData.length === 0) {
    heatmapChart.setOption({
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'value', max: 100 },
      yAxis: { type: 'category', data: [] },
      series: []
    })
    return
  }

  heatmapChart.setOption({
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: {
      type: 'value',
      max: 100,
      axisLine: { lineStyle: { color: '#E4E7ED' } },
      axisLabel: { color: '#606266', formatter: '{value}%' },
      splitLine: { lineStyle: { color: '#E4E7ED', type: 'dashed' } }
    },
    yAxis: {
      type: 'category',
      data: heatmapData.map(item => item.name),
      axisLine: { lineStyle: { color: '#E4E7ED' } },
      axisLabel: { color: '#606266' }
    },
    series: [{
      name: '热度',
      type: 'bar',
      data: heatmapData.map(item => ({
        value: item.heat,
        itemStyle: {
          color: item.heat >= 80 ? '#67C23A' : item.heat >= 60 ? '#E6A23C' : '#909399'
        }
      })),
      barWidth: '50%',
      borderRadius: [0, 4, 4, 0],
      label: {
        show: true,
        position: 'right',
        formatter: '{c}%',
        color: '#606266'
      }
    }]
  })
}

const handleRefresh = () => {
  loadData()
  ElMessage.success('数据已刷新')
}

const goBack = () => {
  router.back()
}

onMounted(() => {
  loadData()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  trendChart?.dispose()
  heatmapChart?.dispose()
  window.removeEventListener('resize', handleResize)
})

const handleResize = () => {
  trendChart?.resize()
  heatmapChart?.resize()
}
</script>

<style scoped>
.course-statistics-page {
  width: 100%;
  height: calc(100vh - 120px);
  display: flex;
  flex-direction: column;
}

.page-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.back-btn {
  width: 36px;
  height: 36px;
}

.page-header h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #1A5EB2;
  flex: 1;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.content-area {
  flex: 1;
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
  gap: 12px;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #303133;
  line-height: 1.2;
}

.stat-label {
  font-size: 12px;
  color: #909399;
  margin-top: 2px;
}

/* 图表卡片 */
.chart-card {
  border-radius: 8px;
}

.card-header h3 {
  margin: 0;
  color: #1A5EB2;
  font-size: 15px;
  font-weight: 600;
}

.chart-container {
  width: 100%;
  height: 260px;
}

/* 词云 */
.word-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 16px 0;
}

.word-tag {
  cursor: pointer;
  transition: all 0.2s;
}

.word-tag:hover {
  transform: scale(1.1);
}

/* 无数据状态 */
.no-data-state {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.no-data-tip {
  color: #909399;
  font-size: 14px;
  margin-top: 16px;
}
</style>
