<template>
  <div class="dashboard-container">
    <!-- 统计概览卡片 -->
    <div class="overview-cards">
      <el-row :gutter="16">
        <el-col :span="6">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-content">
              <div class="stat-icon" style="background: #E8F4FF;">
                <el-icon :size="32" color="#1A5EB2"><User /></el-icon>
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
              <div class="stat-icon" style="background: #E8F7E8;">
                <el-icon :size="32" color="#67C23A"><UserFilled /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ overview.activeStudents || 0 }}</div>
                <div class="stat-label">活跃学生</div>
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
                <div class="stat-value">{{ overview.avgProgress || 0 }}%</div>
                <div class="stat-label">平均进度</div>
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
          <h3>问题趋势（最近7天）</h3>
        </div>
      </template>
      <div ref="trendChartRef" class="chart-container"></div>
    </el-card>

    <!-- 词云与知识点热度 -->
    <el-row :gutter="16">
      <el-col :span="12">
        <el-card shadow="never" class="chart-card">
          <template #header>
            <div class="card-header">
              <h3>高频关键词</h3>
            </div>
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
      </el-col>

      <el-col :span="12">
        <el-card shadow="never" class="chart-card">
          <template #header>
            <div class="card-header">
              <h3>知识点热度分布</h3>
            </div>
          </template>
          <div ref="heatmapChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 下载链接 -->
    <el-card shadow="never" class="download-card">
      <template #header>
        <div class="card-header">
          <h3>课程资源</h3>
        </div>
      </template>
      <div class="download-links">
        <el-button type="primary" :icon="Download" @click="handleDownload">
          下载完整视频
        </el-button>
        <el-button :icon="Link" @click="handlePreview">
          在线预览
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { ElMessage } from 'element-plus'
import {
  User,
  UserFilled,
  ChatDotRound,
  TrendCharts,
  Download,
  Link
} from '@element-plus/icons-vue'
import * as echarts from 'echarts'

const props = defineProps({
  data: {
    type: Object,
    default: () => ({})
  }
})

const trendChartRef = ref(null)
const heatmapChartRef = ref(null)
let trendChart = null
let heatmapChart = null

// 概览数据
const overview = ref(props.data?.overview || {})

// 词云数据
const wordCloud = ref(props.data?.wordCloud || [])

// 获取标签大小
const getTagSize = (weight) => {
  if (weight >= 90) return 'large'
  if (weight >= 70) return 'default'
  return 'small'
}

// 获取标签类型
const getTagType = (weight) => {
  if (weight >= 90) return 'danger'
  if (weight >= 70) return 'warning'
  if (weight >= 50) return 'success'
  return 'info'
}

// 初始化趋势图
const initTrendChart = () => {
  if (!trendChartRef.value || !props.data?.questionTrend) return

  if (trendChart) {
    trendChart.dispose()
  }

  trendChart = echarts.init(trendChartRef.value)
  const trendData = props.data.questionTrend

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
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
      axisLine: {
        lineStyle: {
          color: '#E4E7ED'
        }
      },
      axisLabel: {
        color: '#606266'
      }
    },
    yAxis: {
      type: 'value',
      axisLine: {
        lineStyle: {
          color: '#E4E7ED'
        }
      },
      axisLabel: {
        color: '#606266'
      },
      splitLine: {
        lineStyle: {
          color: '#E4E7ED',
          type: 'dashed'
        }
      }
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

// 初始化热度图
const initHeatmapChart = () => {
  if (!heatmapChartRef.value || !props.data?.knowledgeHeatmap) return

  if (heatmapChart) {
    heatmapChart.dispose()
  }

  heatmapChart = echarts.init(heatmapChartRef.value)
  const heatmapData = props.data.knowledgeHeatmap

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'value',
      max: 100,
      axisLine: {
        lineStyle: {
          color: '#E4E7ED'
        }
      },
      axisLabel: {
        color: '#606266',
        formatter: '{value}%'
      },
      splitLine: {
        lineStyle: {
          color: '#E4E7ED',
          type: 'dashed'
        }
      }
    },
    yAxis: {
      type: 'category',
      data: heatmapData.map(item => item.name),
      axisLine: {
        lineStyle: {
          color: '#E4E7ED'
        }
      },
      axisLabel: {
        color: '#606266'
      }
    },
    series: [
      {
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
      }
    ]
  }

  heatmapChart.setOption(option)
}

// 下载处理
const handleDownload = () => {
  ElMessage.success('正在准备下载，请稍候...')
  // 模拟下载
  setTimeout(() => {
    ElMessage.success('下载已开始')
  }, 1000)
}

// 预览处理
const handlePreview = () => {
  ElMessage.info('将在新窗口打开视频预览')
}

// 监听数据变化
watch(() => props.data, (newData) => {
  if (newData) {
    overview.value = newData.overview || {}
    wordCloud.value = newData.wordCloud || []

    if (newData.questionTrend) {
      initTrendChart()
    }
    if (newData.knowledgeHeatmap) {
      initHeatmapChart()
    }
  }
}, { deep: true })

onMounted(() => {
  initTrendChart()
  initHeatmapChart()

  // 响应式调整
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  if (trendChart) {
    trendChart.dispose()
  }
  if (heatmapChart) {
    heatmapChart.dispose()
  }
  window.removeEventListener('resize', handleResize)
})

const handleResize = () => {
  trendChart?.resize()
  heatmapChart?.resize()
}
</script>

<style scoped>
.dashboard-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 概览卡片 */
.overview-cards {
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

/* 词云 */
.word-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 20px 0;
}

.word-tag {
  cursor: pointer;
  transition: all 0.2s;
}

.word-tag:hover {
  transform: scale(1.1);
}

/* 下载卡片 */
.download-card {
  border-radius: 8px;
}

.download-links {
  display: flex;
  gap: 12px;
  justify-content: center;
  padding: 10px 0;
}
</style>
