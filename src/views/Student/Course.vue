<template>
  <div class="course-page">
    <!-- 顶部面包屑 -->
    <div class="page-breadcrumb">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item>课程</el-breadcrumb-item>
        <el-breadcrumb-item>深度学习基础</el-breadcrumb-item>
        <el-breadcrumb-item v-if="currentChapterTitle">{{ currentChapterTitle }}</el-breadcrumb-item>
      </el-breadcrumb>
    </div>

    <!-- 主体内容 -->
    <el-container class="course-container">
      <!-- 左侧目录 -->
      <el-aside :width="catalogCollapsed ? '60px' : '240px'" class="catalog-aside">
        <CourseCatalog
          :collapsed="catalogCollapsed"
          :chapters="courseChapters"
          :active-chapter-id="currentChapterId"
          @toggle="handleToggleCatalog"
          @select="handleSelectChapter"
        />
      </el-aside>

      <!-- 中间视频区域 -->
      <el-main :class="['video-main', { 'with-question': questionDrawerVisible }]">
        <div class="video-wrapper">
          <VideoPlayer
            ref="videoPlayerRef"
            :video-url="videoUrl"
            :poster="posterUrl"
            :chapters="courseChapters"
            @chapter-change="handleChapterChange"
            @play="handleVideoPlay"
            @pause="handleVideoPause"
          />

          <!-- 视频信息 -->
          <div class="video-info">
            <h2>{{ videoTitle }}</h2>
            <p class="video-desc">{{ videoDescription }}</p>
          </div>
        </div>
      </el-main>

      <!-- 右侧进度面板 -->
      <el-aside v-show="!questionDrawerVisible" width="280px" class="progress-aside">
        <ProgressPanel
          :overall-progress="overallProgress"
          :watched-time="watchedTime"
          :remaining-time="remainingTime"
          :knowledge-list="knowledgeList"
          :qa-history="qaHistory"
          :notes="notes"
          @refresh="handleRefreshProgress"
          @toggle-mastery="handleToggleMastery"
          @add-note="handleAddNote"
          @delete-note="handleDeleteNote"
        />
      </el-aside>
    </el-container>

    <!-- 浮动提问按钮 -->
    <el-button
      type="primary"
      :icon="ChatDotRound"
      circle
      size="large"
      class="question-float-btn"
      :class="{ hidden: questionDrawerVisible }"
      @click="questionDrawerVisible = true"
    >
    </el-button>

    <!-- AI 提问抽屉 -->
    <QuestionDrawer
      v-model="questionDrawerVisible"
      :current-context="currentChapterTitle"
      ref="questionDrawerRef"
    />

    <!-- 添加笔记对话框 -->
    <el-dialog
      v-model="noteDialogVisible"
      title="添加笔记"
      width="500px"
    >
      <el-input
        v-model="newNoteContent"
        type="textarea"
        :rows="6"
        placeholder="请输入笔记内容..."
        maxlength="500"
        show-word-limit
      />
      <template #footer>
        <el-button @click="noteDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveNote" :loading="savingNote">
          保存
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
/* eslint-disable vue/multi-word-component-names */
/* eslint-disable no-unused-vars */
import { ref, computed, onMounted, watch } from 'vue'
import { useStudentStore } from '@/stores/student'
import { ElMessage } from 'element-plus'
import { ChatDotRound } from '@element-plus/icons-vue'
import VideoPlayer from '@/components/Teacher/VideoPlayer.vue'
import CourseCatalog from '@/components/Student/CourseCatalog.vue'
import ProgressPanel from '@/components/Student/ProgressPanel.vue'
import QuestionDrawer from '@/components/Student/QuestionDrawer.vue'

const studentStore = useStudentStore()

const videoPlayerRef = ref(null)
const questionDrawerRef = ref(null)
const noteDialogVisible = ref(false)
const newNoteContent = ref('')
const savingNote = ref(false)
const currentChapterTitle = ref('')
const questionDrawerVisible = ref(false)
const wasPlayingBeforeQuestion = ref(false)

// 课程数据
const courseChapters = ref([
  {
    id: 'chapter_1',
    title: '第一章：神经网络基础',
    sections: [
      { id: 'section_1_1', title: '1.1 神经元模型', startTime: 0, endTime: 200, watched: true },
      { id: 'section_1_2', title: '1.2 前向传播', startTime: 200, endTime: 400, watched: false },
      { id: 'section_1_3', title: '1.3 反向传播', startTime: 400, endTime: 620, watched: false }
    ]
  },
  {
    id: 'chapter_2',
    title: '第二章：卷积神经网络',
    sections: [
      { id: 'section_2_1', title: '2.1 卷积层', startTime: 620, endTime: 850, watched: false },
      { id: 'section_2_2', title: '2.2 池化层', startTime: 850, endTime: 1000, watched: false },
      { id: 'section_2_3', title: '2.3 经典架构', startTime: 1000, endTime: 1280, watched: false }
    ]
  },
  {
    id: 'chapter_3',
    title: '第三章：循环神经网络',
    sections: [
      { id: 'section_3_1', title: '3.1 RNN原理', startTime: 1280, endTime: 1500, watched: false },
      { id: 'section_3_2', title: '3.2 LSTM', startTime: 1500, endTime: 1845, watched: false }
    ]
  }
])

// 视频信息
const videoUrl = ref('https://example.com/mock/video/course_001.mp4')
const posterUrl = ref('https://via.placeholder.com/1280x720/1A5EB2/FFFFFF?text=Video+Poster')
const videoTitle = ref('深度学习基础 - 完整课程')
const videoDescription = ref('本课程涵盖神经网络、卷积网络、循环网络等核心概念，帮助您快速入门深度学习。')

// 计算属性
const catalogCollapsed = computed(() => studentStore.catalogCollapsed)
const currentChapterId = computed(() => studentStore.currentChapterId)
const overallProgress = computed(() => studentStore.overallProgress)
const watchedTime = computed(() => studentStore.progressData?.watchTimeFormatted || '00:00')
const remainingTime = computed(() => studentStore.remainingTime)
const knowledgeList = computed(() => studentStore.progressData?.knowledgeMastery || [])
const qaHistory = computed(() => studentStore.qaHistory)
const notes = computed(() => studentStore.notes)

// 切换目录展开/收缩
const handleToggleCatalog = () => {
  studentStore.toggleCatalog()
}

// 选择章节
const handleSelectChapter = (sectionId) => {
  studentStore.setCurrentChapter(sectionId)

  // 查找对应的小节并跳转
  for (const chapter of courseChapters.value) {
    const section = chapter.sections.find(s => s.id === sectionId)
    if (section) {
      currentChapterTitle.value = section.title
      // 跳转视频时间
      if (videoPlayerRef.value) {
        videoPlayerRef.value.seek(section.startTime)
      }
      break
    }
  }
}

// 章节变化
const handleChapterChange = (chapter) => {
  currentChapterTitle.value = chapter.title
}

// 视频播放
const handleVideoPlay = () => {
  wasPlayingBeforeQuestion.value = true
}

// 视频暂停
const handleVideoPause = () => {
  wasPlayingBeforeQuestion.value = false
}

// 刷新进度
const handleRefreshProgress = async () => {
  await studentStore.fetchProgress()
  ElMessage.success('进度已更新')
}

// 切换掌握状态
const handleToggleMastery = (item) => {
  const statusMap = {
    mastered: 'learning',
    learning: 'not_started',
    not_started: 'mastered'
  }
  const newStatus = statusMap[item.status]
  studentStore.updateKnowledgeMastery(item.knowledgeId, newStatus)
  ElMessage.success(`已标记为：${studentStore.progressData.knowledgeMastery.find(k => k.knowledgeId === item.knowledgeId).status === 'mastered' ? '已掌握' : '学习中'}`)
}

// 添加笔记
const handleAddNote = () => {
  newNoteContent.value = ''
  noteDialogVisible.value = true
}

// 保存笔记
const handleSaveNote = async () => {
  if (!newNoteContent.value.trim()) {
    ElMessage.warning('请输入笔记内容')
    return
  }

  savingNote.value = true

  try {
    const note = {
      content: newNoteContent.value,
      timestamp: new Date().toISOString(),
      chapterId: currentChapterId.value,
      videoTime: 0 // 可以从播放器获取当前时间
    }

    await studentStore.addNote(note)
    ElMessage.success('笔记添加成功')
    noteDialogVisible.value = false
  } catch (error) {
    ElMessage.error('笔记添加失败')
  } finally {
    savingNote.value = false
  }
}

// 删除笔记
const handleDeleteNote = (noteId) => {
  studentStore.deleteNote(noteId)
  ElMessage.success('笔记已删除')
}

// 练习题推荐通知
const handleExerciseRecommended = (_exercise) => {
  ElMessage({
    message: '检测到您对该知识点有疑问，为您推荐了练习题！',
    type: 'warning',
    duration: 3000
  })
}

// 监听提问抽屉的开关状态
watch(questionDrawerVisible, async (newVal) => {
  if (newVal) {
    // 打开抽屉时，暂停视频并记录状态
    if (videoPlayerRef.value) {
      try {
        await videoPlayerRef.value.pause()
        wasPlayingBeforeQuestion.value = false
      } catch (error) {
        console.log('Pause video on drawer open error:', error)
      }
    }
  }
})

// 初始化
onMounted(async () => {
  // 加载学习进度
  await studentStore.fetchProgress()

  // 加载提问历史
  await studentStore.fetchQaHistory()

  // 加载本地笔记
  studentStore.loadNotesFromLocal()

  // 设置默认章节
  if (courseChapters.value.length > 0 && courseChapters.value[0].sections.length > 0) {
    handleSelectChapter(courseChapters.value[0].sections[0].id)
  }
})
</script>

<style scoped>
.course-page {
  width: 100%;
  height: calc(100vh - 100px);
  display: flex;
  flex-direction: column;
}

/* 面包屑 */
.page-breadcrumb {
  padding: 12px 24px;
  background: #FFFFFF;
  border-bottom: 1px solid #E4E7ED;
}

/* 主容器 */
.course-container {
  flex: 1;
  overflow: hidden;
}

/* 左侧目录 */
.catalog-aside {
  background: #FFFFFF;
  border-right: 1px solid #E4E7ED;
  transition: width 0.3s;
}

/* 中间视频区 */
.video-main {
  padding: 24px;
  background: #F5F7FA;
  overflow-y: auto;
  transition: width 0.3s;
}

.video-main.with-question {
  width: 55%;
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

.video-info h2 {
  margin: 0 0 8px 0;
  color: #1A5EB2;
  font-size: 20px;
  font-weight: 600;
}

.video-desc {
  margin: 0;
  color: #606266;
  font-size: 14px;
  line-height: 1.6;
}

/* 右侧进度面板 */
.progress-aside {
  background: #FFFFFF;
  border-left: 1px solid #E4E7ED;
  transition: width 0.3s;
}

/* 浮动提问按钮 */
.question-float-btn {
  position: fixed;
  bottom: 40px;
  right: 300px;
  width: 56px;
  height: 56px;
  font-size: 24px;
  box-shadow: 0 4px 12px rgba(26, 94, 178, 0.4);
  z-index: 100;
  transition: all 0.3s;
}

.question-float-btn:hover {
  transform: scale(1.1);
  box-shadow: 0 6px 16px rgba(26, 94, 178, 0.5);
}

.question-float-btn.hidden {
  opacity: 0;
  pointer-events: none;
}
</style>
