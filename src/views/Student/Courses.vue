<template>
  <div class="student-courses-container">
    <!-- 头部 -->
    <div class="courses-header">
      <h1>课程列表</h1>
      <el-input
        v-model="searchKeyword"
        placeholder="搜索课程..."
        prefix-icon="Search"
        style="width: 300px"
        clearable
      />
    </div>

    <!-- 课程卡片列表 -->
    <div v-loading="loading" class="courses-list">
      <div v-if="filteredCourses.length === 0 && !loading" class="empty-state">
        <el-empty description="暂无可用课程">
          <el-icon :size="120" color="#DCDFE6"><Reading /></el-icon>
        </el-empty>
      </div>

      <div v-else class="course-cards">
        <el-card
          v-for="course in filteredCourses"
          :key="course.id"
          shadow="hover"
          class="course-card"
          @click="handleSelectCourse(course)"
        >
          <div class="card-cover">
            <img v-if="course.cover" :src="course.cover" :alt="course.title" />
            <div v-else class="cover-placeholder">
              <el-icon :size="60"><Document /></el-icon>
            </div>
            <div class="cover-progress">
              <el-progress
                :percentage="course.progress || 0"
                :color="getProgressColor(course.progress)"
                :show-text="false"
              />
            </div>
          </div>

          <div class="card-content">
            <h3 class="card-title">{{ course.title }}</h3>
            <p class="card-description">{{ course.description }}</p>

            <div class="card-meta">
              <span class="meta-item">
                <el-icon><User /></el-icon>
                {{ course.teacher || '教师' }}
              </span>
              <span class="meta-item">
                <el-icon><Clock /></el-icon>
                {{ course.duration || '未知时长' }}
              </span>
            </div>

            <div class="card-footer">
              <div class="progress-info">
                <span class="progress-text">学习进度: {{ course.progress || 0 }}%</span>
              </div>
              <el-button type="primary" size="small" @click.stop="handleSelectCourse(course)">
                {{ course.progress > 0 ? '继续学习' : '开始学习' }}
              </el-button>
            </div>
          </div>
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup>
/* eslint-disable vue/multi-word-component-names */
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  Reading,
  Document,
  Search,
  User,
  Clock
} from '@element-plus/icons-vue'
import * as api from '@/api'

const router = useRouter()

const loading = ref(false)
const searchKeyword = ref('')
const courses = ref([])

// 过滤后的课程列表
const filteredCourses = computed(() => {
  if (!searchKeyword.value) {
    return courses.value
  }
  const keyword = searchKeyword.value.toLowerCase()
  return courses.value.filter(course =>
    course.title.toLowerCase().includes(keyword) ||
    course.description.toLowerCase().includes(keyword)
  )
})

// 获取进度条颜色
const getProgressColor = (progress) => {
  if (progress >= 80) return '#67C23A'
  if (progress >= 50) return '#E6A23C'
  if (progress >= 20) return '#1A5EB2'
  return '#909399'
}

// 获取课程列表
const fetchCourses = async () => {
  loading.value = true
  try {
    // 调用API获取课程列表
    const result = await api.getCourseList()
    if (result.success) {
      // 为每个课程添加一些模拟数据
      courses.value = result.data.courses.map(course => ({
        ...course,
        progress: Math.floor(Math.random() * 100), // 模拟学习进度
        teacher: '教师',
        duration: '30分钟',
        cover: course.cover || null
      }))
    }
  } catch (error) {
    ElMessage.error('获取课程列表失败')
  } finally {
    loading.value = false
  }
}

// 选择课程
const handleSelectCourse = (course) => {
  router.push(`/student/course/${course.id}`)
}

onMounted(() => {
  fetchCourses()
})
</script>

<style scoped>
.student-courses-container {
  width: 100%;
  min-height: calc(100vh - 120px);
  padding: 20px;
}

.courses-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.courses-header h1 {
  margin: 0;
  color: #1A5EB2;
  font-size: 28px;
  font-weight: 600;
}

.courses-list {
  min-height: 400px;
}

.empty-state {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

.course-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 24px;
}

.course-card {
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s;
  overflow: hidden;
}

.course-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(26, 94, 178, 0.15);
}

.course-card :deep(.el-card__body) {
  padding: 0;
}

.card-cover {
  position: relative;
  width: 100%;
  height: 180px;
  overflow: hidden;
  background: linear-gradient(135deg, #E8F4FF 0%, #F0F7FF 100%);
}

.card-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.cover-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #1A5EB2;
}

.cover-progress {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 12px 16px;
  background: linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 100%);
}

.cover-progress :deep(.el-progress) {
  margin-bottom: 0;
}

.cover-progress :deep(.el-progress-bar__outer) {
  background-color: rgba(255, 255, 255, 0.3);
}

.card-content {
  padding: 16px;
}

.card-title {
  margin: 0 0 8px 0;
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.card-description {
  margin: 0 0 12px 0;
  font-size: 14px;
  color: #909399;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  line-height: 1.5;
  min-height: 42px;
}

.card-meta {
  display: flex;
  gap: 16px;
  margin-bottom: 12px;
  font-size: 13px;
  color: #909399;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid #E4E7ED;
}

.progress-info {
  flex: 1;
}

.progress-text {
  font-size: 13px;
  color: #606266;
}

/* 搜索框样式优化 */
:deep(.el-input__wrapper) {
  border-radius: 20px;
}

:deep(.el-input__wrapper:hover) {
  box-shadow: 0 0 0 1px #1A5EB2 inset;
}

:deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px #1A5EB2 inset;
}
</style>
