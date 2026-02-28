<template>
  <div class="workspace-page">
    <!-- 顶部操作区 -->
    <div class="page-header">
      <div class="header-left">
        <h2>我的智课</h2>
        <p class="header-desc">管理和编辑你的智课项目</p>
      </div>
      <div class="header-right">
        <el-button type="primary" :icon="Plus" @click="goToCreate">
          + 添加智课
        </el-button>
      </div>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="loading-container">
      <el-skeleton :rows="3" animated />
    </div>

    <!-- 空状态 -->
    <div v-else-if="smartCourses.length === 0" class="empty-state">
      <el-empty description="还没有智课项目，点击上方按钮创建第一个吧">
        <el-button type="primary" :icon="Plus" @click="goToCreate">
          创建第一个智课
        </el-button>
      </el-empty>
    </div>

    <!-- 卡片网格展示 -->
    <div v-else class="cards-grid">
      <div
        v-for="course in smartCourses"
        :key="course.id"
        class="course-card"
        @click="handleCardClick(course)"
      >
        <!-- 封面图 -->
        <div class="card-cover">
          <img :src="course.cover" :alt="course.title" />
          <!-- 状态标签 -->
          <div class="status-tag" :class="getStatusInfo(course.status).class">
            {{ getStatusInfo(course.status).text }}
          </div>
        </div>

        <!-- 卡片内容 -->
        <div class="card-content">
          <h3 class="card-title">{{ course.title }}</h3>
          <div class="card-meta">
            <span class="meta-item">
              <el-icon><Document /></el-icon>
              {{ course.filesCount }} 个文件
            </span>
            <span class="meta-item">
              <el-icon><Clock /></el-icon>
              {{ formatDate(course.updatedAt) }}
            </span>
          </div>
        </div>

        <!-- 操作按钮区 -->
        <div class="card-actions" @click.stop>
          <!-- 主操作按钮 -->
          <el-button size="small" text @click="handleMainAction(course)">
            <el-icon><Edit /></el-icon>
            {{ getMainActionText(course) }}
          </el-button>

          <!-- 查看课件按钮 -->
          <el-button size="small" text @click="handleViewFiles(course)">
            <el-icon><Folder /></el-icon>
            课件
          </el-button>

          <!-- 统计按钮（已发布课程显示） -->
          <el-button
            v-if="isPublished(course.status)"
            size="small"
            text
            @click="handleStatistics(course)"
          >
            <el-icon><DataAnalysis /></el-icon>
            统计
          </el-button>

          <!-- 更多操作菜单 -->
          <el-dropdown v-if="canDelete(course.status) || isPublished(course.status)" trigger="click" @command="(cmd) => handleMoreAction(cmd, course)">
            <el-button size="small" text>
              <el-icon><MoreFilled /></el-icon>
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <!-- 已发布课程显示撤回发布 -->
                <el-dropdown-item v-if="isPublished(course.status)" command="unpublish">
                  <el-icon><RefreshLeft /></el-icon>
                  撤回发布
                </el-dropdown-item>
                <!-- 可删除的课程显示删除 -->
                <el-dropdown-item v-if="canDelete(course.status)" command="delete" class="danger-item">
                  <el-icon><Delete /></el-icon>
                  删除
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>

          <!-- 直接删除按钮（没有更多菜单时） -->
          <el-popconfirm
            v-else
            title="确定删除这个智课吗？"
            confirm-button-text="确定"
            cancel-button-text="取消"
            @confirm="handleDelete(course)"
          >
            <template #reference>
              <el-button size="small" text type="danger">
                <el-icon><Delete /></el-icon>
              </el-button>
            </template>
          </el-popconfirm>
        </div>
      </div>
    </div>

    <!-- 查看课件弹窗 -->
    <el-dialog
      v-model="filesDialogVisible"
      :title="`${currentCourseTitle} - 课程课件`"
      width="500px"
    >
      <div class="files-content">
        <el-empty v-if="currentCourseFiles.length === 0" description="暂无课件文件" />
        <div v-else class="files-list">
          <div v-for="file in currentCourseFiles" :key="file.id" class="file-item">
            <el-icon class="file-icon"><Document /></el-icon>
            <div class="file-info">
              <div class="file-name">{{ file.name }}</div>
              <div class="file-meta">{{ formatFileSize(file.size) }} · {{ formatDate(file.uploadTime) }}</div>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useCourseStore } from '@/stores/course'
import { ElMessage } from 'element-plus'
import {
  Plus,
  Document,
  Clock,
  View,
  Edit,
  Delete,
  VideoPlay,
  DataAnalysis,
  Folder,
  MoreFilled,
  RefreshLeft
} from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()
const courseStore = useCourseStore()

const loading = ref(false)
const smartCourses = ref([])

// 查看课件弹窗
const filesDialogVisible = ref(false)
const currentCourseFiles = ref([])
const currentCourseTitle = ref('')

// 课程状态映射
const statusMap = {
  'draft': { text: '草稿', class: 'draft', step: 0 },
  'uploaded': { text: '已上传', class: 'uploaded', step: 1 },
  'knowledge_editing': { text: '编辑知识结构', class: 'knowledge-editing', step: 1 },
  'script_editing': { text: '编辑脚本', class: 'script-editing', step: 2 },
  'completed': { text: '已完成', class: 'completed', step: 3 },
  'published': { text: '已发布', class: 'published', step: 3 }
}

// 判断是否已发布
const isPublished = (status) => status === 'published'

// 判断是否已有视频
const hasVideo = (status) => ['completed', 'published'].includes(status)

// 判断是否可以删除（未发布）
const canDelete = (status) => status !== 'published'

/**
 * 获取智课列表
 */
const fetchCourses = async () => {
  loading.value = true
  try {
    const result = await courseStore.fetchSmartCourseList()
    if (result.success) {
      smartCourses.value = result.data.courses
    }
  } finally {
    loading.value = false
  }
}

/**
 * 格式化日期
 */
const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  const now = new Date()
  const diff = now - date
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))

  if (days === 0) return '今天'
  if (days === 1) return '昨天'
  if (days < 7) return `${days}天前`
  if (days < 30) return `${Math.floor(days / 7)}周前`
  return date.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' })
}

/**
 * 格式化文件大小
 */
const formatFileSize = (bytes) => {
  if (!bytes || bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

/**
 * 获取状态信息
 */
const getStatusInfo = (status) => {
  return statusMap[status] || statusMap['draft']
}

/**
 * 根据课程状态获取跳转路径（整卡点击）
 * 有视频：进播放页
 * 无视频：进编辑页
 */
const getCoursePath = (course) => {
  // 已有视频，直接播放
  if (hasVideo(course.status)) {
    return `/teacher/course/${course.id}/play`
  }
  // 没有视频，进编辑页
  return getEditPath(course.status, course.id)
}

/**
 * 获取编辑页面路径
 */
const getEditPath = (status, id) => {
  switch (status) {
    case 'draft':
    case 'uploaded':
      return `/teacher/course/${id}/create`
    case 'knowledge_editing':
      return `/teacher/course/${id}/edit`
    case 'script_editing':
      return `/teacher/course/${id}/script`
    default:
      return `/teacher/course/${id}/create`
  }
}

/**
 * 获取主操作按钮文本
 */
const getMainActionText = (course) => {
  const status = course.status
  switch (status) {
    case 'draft':
    case 'uploaded':
      return '开始制作'
    case 'knowledge_editing':
    case 'script_editing':
      return '继续制作'
    case 'completed':
      return '观看视频'
    case 'published':
      return '查看详情'
    default:
      return '开始制作'
  }
}

/**
 * 整卡点击 - 根据状态跳转到对应页面
 */
const handleCardClick = (course) => {
  const path = getCoursePath(course)
  router.push(path)
}

/**
 * 主操作按钮点击（整卡点击也用这个）
 */
const handleMainAction = (course) => {
  // 已有视频，进播放页
  if (hasVideo(course.status)) {
    router.push(`/teacher/course/${course.id}/play`)
  } else {
    // 没有视频，进编辑页
    const path = getEditPath(course.status, course.id)
    router.push(path)
  }
}

/**
 * 查看课件
 */
const handleViewFiles = async (course) => {
  // 获取课程详情中的文件列表
  const result = await courseStore.fetchSmartCourseById(course.id)
  if (result.success && result.data) {
    currentCourseFiles.value = result.data.files || []
    currentCourseTitle.value = result.data.title
    filesDialogVisible.value = true
  }
}

/**
 * 统计数据跳转
 */
const handleStatistics = (course) => {
  router.push(`/teacher/course/${course.id}/statistics`)
}

/**
 * 预览播放
 */
/**
 * 更多操作
 */
const handleMoreAction = (command, course) => {
  switch (command) {
    case 'delete':
      handleDelete(course)
      break
    case 'unpublish':
      handleUnpublish(course)
      break
  }
}

/**
 * 撤回发布
 */
const handleUnpublish = async (course) => {
  const result = await courseStore.updateCourseStatus(course.id, 'completed', 'unpublish')
  if (result.success) {
    ElMessage.success('已撤回发布，可以重新编辑内容')
    await fetchCourses()
  } else {
    ElMessage.error(result.message || '撤回发布失败')
  }
}

/**
 * 删除智课
 */
const handleDelete = async (course) => {
  const result = await courseStore.deleteSmartCourse(course.id)
  if (result.success) {
    ElMessage.success('智课项目已删除')
    await fetchCourses()
  } else {
    ElMessage.error(result.message || '删除失败')
  }
}

/**
 * 跳转到创建页
 */
const goToCreate = () => {
  router.push('/teacher/course/create')
}

onMounted(() => {
  fetchCourses()
})

// 监听路由变化，返回工作空间时刷新数据
watch(
  () => route.path,
  (newPath) => {
    if (newPath === '/teacher/workspace') {
      fetchCourses()
    }
  }
)
</script>

<style scoped>
.workspace-page {
  width: 100%;
  height: 100%;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
}

.header-left h2 {
  margin: 0 0 4px 0;
  font-size: 24px;
  font-weight: 600;
  color: #1A5EB2;
}

.header-desc {
  margin: 0;
  font-size: 14px;
  color: #909399;
}

.header-right {
  display: flex;
  gap: 12px;
}

.loading-container {
  padding: 40px;
  background: #ffffff;
  border-radius: 8px;
}

.empty-state {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
  background: #ffffff;
  border-radius: 8px;
}

/* 卡片网格 */
.cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
}

.course-card {
  background: #ffffff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
  cursor: pointer;
  border: 1px solid #e4e7ed;
}

.course-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(26, 94, 178, 0.15);
  border-color: #1a5eb2;
}

/* 封面区域 */
.card-cover {
  position: relative;
  width: 100%;
  height: 160px;
  overflow: hidden;
  background: #f5f7fa;
}

.card-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.status-tag {
  position: absolute;
  top: 12px;
  right: 12px;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.status-tag.completed {
  background: rgba(103, 194, 58, 0.9);
  color: #ffffff;
}

.status-tag.draft {
  background: rgba(144, 147, 153, 0.9);
  color: #ffffff;
}

.status-tag.uploaded {
  background: rgba(64, 158, 255, 0.9);
  color: #ffffff;
}

.status-tag.knowledge-editing {
  background: rgba(230, 162, 60, 0.9);
  color: #ffffff;
}

.status-tag.script-editing {
  background: rgba(245, 108, 108, 0.9);
  color: #ffffff;
}

/* 卡片内容 */
.card-content {
  padding: 16px;
}

.card-title {
  margin: 0 0 12px 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.card-meta {
  display: flex;
  gap: 16px;
  font-size: 13px;
  color: #909399;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

/* 操作按钮区 */
.card-actions {
  display: flex;
  justify-content: space-around;
  padding: 12px 16px;
  border-top: 1px solid #f0f2f5;
  background: #fafbfc;
}

.card-actions .el-button {
  flex: 1;
  justify-content: center;
}

.card-actions .el-button:hover {
  background: #f0f7ff;
  color: #1a5eb2;
}

/* 删除项样式 */
:deep(.danger-item) {
  color: #f56c6c;
}

:deep(.danger-item:hover) {
  background: #fef0f0;
  color: #f56c6c;
}

/* 已发布状态标签 */
.status-tag.published {
  background: rgba(103, 194, 58, 0.9);
  color: #ffffff;
}

/* 课件弹窗样式 */
.files-content {
  padding: 10px 0;
}

.files-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.file-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  transition: all 0.2s;
}

.file-item:hover {
  background: #f5f7fa;
  border-color: #1a5eb2;
}

.file-icon {
  font-size: 28px;
  color: #1A5EB2;
}

.file-info {
  flex: 1;
  min-width: 0;
}

.file-name {
  font-size: 14px;
  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.file-meta {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}
</style>
