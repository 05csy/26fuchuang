<template>
  <div class="preview-page-container">
    <el-row :gutter="20">
      <!-- 主内容区 -->
      <el-col :span="18">
        <el-card shadow="never" class="content-card">
          <div class="page-header">
            <el-breadcrumb separator="/">
              <el-breadcrumb-item :to="{ path: '/teacher/workspace' }">工作空间</el-breadcrumb-item>
              <el-breadcrumb-item :to="{ path: '/teacher/style' }">智课形式配置</el-breadcrumb-item>
              <el-breadcrumb-item>预览与提交</el-breadcrumb-item>
            </el-breadcrumb>
            <h2>视频预览与调整</h2>
          </div>

          <!-- 视频状态提示 -->
          <el-alert
            v-if="!videoData"
            type="info"
            :closable="false"
            show-icon
            class="status-alert"
          >
            <template #default>
              <span>视频正在合成中，请稍候...</span>
            </template>
          </el-alert>

          <!-- 视频播放器 -->
          <div class="video-section" v-if="videoData">
            <VideoPlayer
              ref="videoPlayerRef"
              :video-url="videoData.videoUrl"
              :poster="videoData.thumbnailUrl"
              :chapters="videoData.chapters"
              @chapter-change="handleChapterChange"
              @ended="handleVideoEnded"
            />

            <!-- 章节列表 -->
            <div class="chapters-list">
              <h4>章节列表</h4>
              <div class="chapter-items">
                <div
                  v-for="(chapter, index) in videoData.chapters"
                  :key="index"
                  class="chapter-item"
                  :class="{ active: currentChapter?.id === chapter.id }"
                  @click="jumpToChapter(chapter)"
                >
                  <div class="chapter-info">
                    <span class="chapter-index">{{ index + 1 }}</span>
                    <div class="chapter-details">
                      <div class="chapter-name">{{ chapter.title }}</div>
                      <div class="chapter-time">{{ formatTime(chapter.startTime) }} - {{ formatTime(chapter.endTime) }}</div>
                    </div>
                  </div>
                  <el-icon class="chapter-play-icon"><VideoPlay /></el-icon>
                </div>
              </div>
            </div>
          </div>

          <!-- 操作按钮 -->
          <div class="preview-actions">
            <el-button size="large" @click="handleBack">
              <el-icon><ArrowLeft /></el-icon>
              返回修改
            </el-button>
            <el-button type="primary" size="large" @click="handleSubmit" :loading="submitting">
              <el-icon><Check /></el-icon>
              确认提交
            </el-button>
          </div>
        </el-card>
      </el-col>

      <!-- 右侧对话区 -->
      <el-col :span="6">
        <el-card shadow="never" class="chat-card">
          <AiChatPanel
            context="preview"
            @response="handleAiResponse"
            ref="chatPanelRef"
          />
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
/* eslint-disable vue/multi-word-component-names */
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCourseStore } from '@/stores/course'
import { ElMessage, ElMessageBox } from 'element-plus'
import { VideoPlay, ArrowLeft, Check } from '@element-plus/icons-vue'
import VideoPlayer from '@/components/Teacher/VideoPlayer.vue'
import AiChatPanel from '@/components/Teacher/AiChatPanel.vue'
import { submitCourseConfig } from '@/api'

const router = useRouter()
const courseStore = useCourseStore()

const videoPlayerRef = ref(null)
const chatPanelRef = ref(null)
const videoData = ref(null)
const currentChapter = ref(null)
const submitting = ref(false)

const formatTime = (seconds) => {
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}

const jumpToChapter = (chapter) => {
  if (chatPanelRef.value) {
    chatPanelRef.value.addSystemMessage(`已跳转到章节：${chapter.title}`)
  }
}

const handleChapterChange = (chapter) => {
  currentChapter.value = chapter
}

const handleVideoEnded = () => {
  ElMessage.success('视频播放完成')
}

const handleBack = () => {
  router.back()
}

const handleSubmit = async () => {
  try {
    await ElMessageBox.confirm(
      '确认提交当前智课视频吗？提交后将进入统计分析阶段。',
      '确认提交',
      {
        confirmButtonText: '确认提交',
        cancelButtonText: '继续预览',
        type: 'success'
      }
    )

    submitting.value = true

    const result = await submitCourseConfig(courseStore.currentCourseId, {
      ...courseStore.courseConfig,
      status: 'submitted'
    })

    if (result.success) {
      ElMessage.success('智课视频提交成功！')
      courseStore.videoPreview = videoData.value
      setTimeout(() => {
        router.push('/teacher/statistics')
      }, 1000)
    }
  } catch {
    // User cancelled
  } finally {
    submitting.value = false
  }
}

const handleAiResponse = () => {
  // Handle AI response
}

onMounted(async () => {
  const result = await courseStore.fetchVideoPreview()
  if (result) {
    videoData.value = result.data
  }
})
</script>

<style scoped>
.preview-page-container {
  width: 100%;
  height: calc(100vh - 120px);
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

.content-card,
.chat-card {
  border-radius: 8px;
  height: 100%;
}

.chat-card :deep(.el-card__body) {
  padding: 0;
  height: calc(100vh - 200px);
}

.status-alert {
  margin-bottom: 20px;
}

/* 视频区域 */
.video-section {
  margin-bottom: 24px;
}

/* 章节列表 */
.chapters-list {
  margin-top: 24px;
}

.chapters-list h4 {
  margin: 0 0 16px 0;
  color: #1A5EB2;
  font-size: 16px;
  font-weight: 600;
}

.chapter-items {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.chapter-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  background: #FAFBFC;
  border: 1px solid #E4E7ED;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.chapter-item:hover {
  border-color: #1A5EB2;
  background: #F0F7FF;
}

.chapter-item.active {
  border-color: #1A5EB2;
  background: #E8F4FF;
}

.chapter-info {
  display: flex;
  align-items: center;
  gap: 16px;
}

.chapter-index {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #1A5EB2;
  color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 14px;
}

.chapter-details {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.chapter-name {
  font-size: 15px;
  font-weight: 500;
  color: #303133;
}

.chapter-time {
  font-size: 13px;
  color: #909399;
}

.chapter-play-icon {
  color: #1A5EB2;
  font-size: 20px;
}

/* 操作按钮 */
.preview-actions {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid #E4E7ED;
}
</style>
