<template>
  <div class="video-play-page">
    <!-- 页面标题区 -->
    <div class="page-header">
      <el-button :icon="ArrowLeft" @click="goBack" circle class="back-btn" />
      <h2>{{ courseInfo.title }}</h2>
      <div class="header-actions">
        <!-- 未完成：提示 -->
        <el-tag v-if="!isCompleted" type="info" size="small">
          {{ getStatusText(courseInfo.status) }}
        </el-tag>

        <!-- 已完成未发布：可编辑、可发布 -->
        <template v-else-if="isCompleted && !isPublished">
          <!-- 编辑下拉菜单 -->
          <el-dropdown @command="handleEditCommand" trigger="click">
            <el-button :icon="Edit" link class="edit-btn">编辑</el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="upload">重新上传资料</el-dropdown-item>
                <el-dropdown-item command="knowledge">编辑知识结构</el-dropdown-item>
                <el-dropdown-item command="script">编辑脚本</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
          <!-- 发布按钮 -->
          <el-button :icon="Check" type="success" @click="handleSubmit" link>
            发布
          </el-button>
        </template>

        <!-- 已发布：只能撤回 -->
        <template v-else-if="isPublished">
          <el-tag type="success" size="small">已发布</el-tag>
          <el-button :icon="RefreshLeft" @click="handleUnpublish" link>
            撤回发布
          </el-button>
        </template>
      </div>
    </div>

    <!-- 视频播放区域 -->
    <el-container class="video-container">
      <!-- 中间视频区域 -->
      <el-main class="video-main">
        <!-- 视频播放器 -->
        <div class="video-wrapper">
          <VideoPlayer
            ref="videoPlayerRef"
            :video-url="courseInfo.videoUrl || defaultVideoUrl"
            :poster="courseInfo.cover"
            :chapters="flatChapters"
            @chapter-change="handleChapterChange"
          />

          <!-- 视频信息 -->
          <div class="video-info">
            <h3>{{ courseInfo.title }}</h3>
            <p class="video-desc">{{ courseInfo.description || '暂无描述' }}</p>
            <div class="video-meta">
              <span>状态：{{ getStatusText(courseInfo.status) }}</span>
              <span v-if="courseInfo.submittedAt">· 发布时间：{{ formatDate(courseInfo.submittedAt) }}</span>
            </div>
          </div>
        </div>
      </el-main>

      <!-- 右侧目录 -->
      <el-aside :width="catalogCollapsed ? '60px' : '280px'" class="catalog-aside">
        <div class="course-catalog" :class="{ collapsed: catalogCollapsed }">
          <div class="catalog-header">
            <transition name="fade">
              <span v-if="!catalogCollapsed" class="catalog-title">课程目录</span>
            </transition>
            <el-button
              :icon="catalogCollapsed ? ArrowLeft : ArrowRight"
              circle
              size="small"
              @click="toggleCatalog"
            />
          </div>

          <el-scrollbar class="catalog-content">
            <div class="chapters-list">
              <div
                v-for="(chapter, index) in chapters"
                :key="chapter.id"
                class="chapter-item"
                :class="{ active: currentChapterIndex === index }"
                @click="jumpToChapter(index)"
              >
                <div class="chapter-index">{{ index + 1 }}</div>
                <div class="chapter-content" v-if="!catalogCollapsed">
                  <div class="chapter-name">{{ chapter.title }}</div>
                  <div class="chapter-desc">{{ chapter.description || '暂无描述' }}</div>
                </div>
                <div class="chapter-time" v-if="!catalogCollapsed">
                  {{ formatTime(chapter.startTime) }}
                </div>
              </div>
            </div>
          </el-scrollbar>
        </div>
      </el-aside>
    </el-container>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowLeft, ArrowRight, Edit, Check, RefreshLeft } from '@element-plus/icons-vue'
import VideoPlayer from '@/components/Teacher/VideoPlayer.vue'
import api from '@/api'

const router = useRouter()
const route = useRoute()

const videoPlayerRef = ref(null)
const catalogCollapsed = ref(false)
const currentChapterIndex = ref(0)

// 课程信息
const courseInfo = ref({
  id: '',
  title: '',
  cover: '',
  videoUrl: '',
  description: '',
  status: 'draft',
  submittedAt: null
})

// 章节数据
const chapters = ref([])

// 默认视频URL（没有视频时使用空字符串）
const defaultVideoUrl = ''

// 是否已完成（有视频）
const isCompleted = computed(() => ['completed', 'published'].includes(courseInfo.value.status))

// 是否已发布
const isPublished = computed(() => !!courseInfo.value.submittedAt)

// 扁平化章节数据
const flatChapters = computed(() => {
  return chapters.value.map(chapter => ({
    id: chapter.id,
    title: chapter.title,
    startTime: chapter.startTime,
    endTime: chapter.endTime
  }))
})

// 获取状态文字
const getStatusText = (status) => {
  const statusMap = {
    'draft': '草稿',
    'uploaded': '已上传资料',
    'knowledge_editing': '编辑知识结构中',
    'script_editing': '编辑脚本中',
    'completed': '已完成',
    'published': '已发布'
  }
  return statusMap[status] || '未知状态'
}

// 格式化时间
const formatTime = (seconds) => {
  const minutes = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

// 格式化日期
const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' })
}

// 跳转到指定章节
const jumpToChapter = (index) => {
  const chapter = chapters.value[index]
  if (chapter && videoPlayerRef.value) {
    videoPlayerRef.value.seek(chapter.startTime)
  }
}

// 章节变化
const handleChapterChange = (chapter) => {
  const index = chapters.value.findIndex(ch => ch.id === chapter.id)
  if (index !== -1) {
    currentChapterIndex.value = index
  }
}

// 切换目录
const toggleCatalog = () => {
  catalogCollapsed.value = !catalogCollapsed.value
}

// 编辑命令处理
const handleEditCommand = (command) => {
  switch (command) {
    case 'upload':
      router.push(`/teacher/course/${courseInfo.value.id}/create`)
      break
    case 'knowledge':
      router.push(`/teacher/course/${courseInfo.value.id}/edit`)
      break
    case 'script':
      router.push(`/teacher/course/${courseInfo.value.id}/script`)
      break
  }
}

// 发布课程
const handleSubmit = async () => {
  try {
    await ElMessageBox.confirm(
      '确认发布给学生端吗？',
      '确认发布',
      { confirmButtonText: '发布', cancelButtonText: '取消', type: 'success' }
    )
    const result = await api.submitSmartCourse(courseInfo.value.id)
    if (result.success) {
      courseInfo.value.submittedAt = result.data.submittedAt
      courseInfo.value.status = 'published'
      ElMessage.success('发布成功')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('发布失败')
    }
  }
}

// 撤回发布
const handleUnpublish = async () => {
  try {
    await ElMessageBox.confirm(
      '撤回发布后，学生端将无法查看此课程，确认撤回吗？',
      '确认撤回',
      { confirmButtonText: '撤回', cancelButtonText: '取消', type: 'warning' }
    )
    const result = await api.updateCourseStatus(courseInfo.value.id, 'completed')
    if (result.success) {
      courseInfo.value.submittedAt = null
      courseInfo.value.status = 'completed'
      // 重新加载课程数据确保状态同步
      await loadCourseData()
      ElMessage.success('已撤回发布')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('撤回失败')
    }
  }
}

// 去编辑脚本
// 返回
const goBack = () => {
  router.push('/teacher/workspace')
}

// 加载数据
const loadCourseData = async () => {
  const result = await api.getSmartCourseById(route.params.id)
  if (result.success && result.data) {
    courseInfo.value = result.data
    // 从API获取课程目录
    const chaptersResult = await api.getTeacherCourseChapters(route.params.id)
    if (chaptersResult.success && chaptersResult.data) {
      chapters.value = chaptersResult.data.chapters || []
    } else {
      chapters.value = []
    }
  }
}

onMounted(() => {
  loadCourseData()
})
</script>

<style scoped>
.video-play-page {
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
  align-items: center;
}

.edit-btn {
  color: #1A5EB2;
  font-size: 14px;
}

.edit-btn:hover {
  color: #145496;
}

/* 视频区域 */
.video-container {
  flex: 1;
  overflow: hidden;
}

.video-main {
  padding: 24px;
  background: #F5F7FA;
  overflow-y: auto;
}

.video-wrapper {
  max-width: 1200px;
  margin: 0 auto;
}

.video-info {
  margin-top: 20px;
  padding: 20px;
  background: #FFFFFF;
  border-radius: 8px;
}

.video-info h3 {
  margin: 0 0 8px 0;
  color: #1A5EB2;
  font-size: 18px;
  font-weight: 600;
}

.video-desc {
  margin: 0 0 12px 0;
  color: #606266;
  font-size: 14px;
  line-height: 1.6;
}

.video-meta {
  font-size: 13px;
  color: #909399;
}

.video-meta span {
  margin-right: 16px;
}

/* 无视频占位 */
/* 右侧目录 */
.catalog-aside {
  background: #FFFFFF;
  border-left: 1px solid #E4E7ED;
  transition: width 0.3s;
}

.course-catalog {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.course-catalog.collapsed {
  width: 60px;
}

.course-catalog.collapsed :deep(.el-scrollbar) {
  display: none;
}

.catalog-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 12px;
  border-bottom: 1px solid #E4E7ED;
  min-height: 56px;
}

.catalog-title {
  font-size: 15px;
  font-weight: 600;
  color: #1A5EB2;
}

.catalog-content {
  flex: 1;
  overflow: hidden;
}

.chapters-list {
  padding: 8px 0;
}

.chapter-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  cursor: pointer;
  transition: all 0.2s;
  border-left: 3px solid transparent;
}

.chapter-item:hover {
  background: #f0f7ff;
}

.chapter-item.active {
  background: #e8f4ff;
  border-left-color: #1a5eb2;
}

.chapter-index {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #1A5EB2;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 13px;
  flex-shrink: 0;
}

.chapter-content {
  flex: 1;
  min-width: 0;
}

.chapter-name {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.chapter-desc {
  font-size: 12px;
  color: #909399;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.chapter-time {
  font-size: 12px;
  color: #909399;
  flex-shrink: 0;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.catalog-content::-webkit-scrollbar {
  width: 6px;
}

.catalog-content::-webkit-scrollbar-thumb {
  background-color: #dcdfe6;
  border-radius: 3px;
}
</style>
