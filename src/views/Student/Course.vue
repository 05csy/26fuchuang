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
      <el-aside :width="catalogCollapsed ? '60px' : '280px'" class="catalog-aside">
        <CourseCatalog
          :collapsed="catalogCollapsed"
          :chapters="flatChapters"
          :active-chapter-id="currentChapterId"
          @toggle="handleToggleCatalog"
          @select="handleSelectChapter"
        />
      </el-aside>

      <!-- 中间视频区域 -->
      <el-main class="video-main">
        <div class="video-wrapper">
          <VideoPlayer
            ref="videoPlayerRef"
            :video-url="videoUrl"
            :poster="posterUrl"
            :chapters="flatChapters"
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
import { ref, computed, onMounted } from 'vue'
import { useStudentStore } from '@/stores/student'
import { ElMessage } from 'element-plus'
import VideoPlayer from '@/components/Teacher/VideoPlayer.vue'
import CourseCatalog from '@/components/Student/CourseCatalog.vue'
import ProgressPanel from '@/components/Student/ProgressPanel.vue'
import api from '@/api'

const studentStore = useStudentStore()

const videoPlayerRef = ref(null)
const noteDialogVisible = ref(false)
const newNoteContent = ref('')
const savingNote = ref(false)
const currentChapterTitle = ref('')

// 从 API 获取课程数据
const courseChapters = ref([])

// 扁平化的章节数据（用于目录组件）
const flatChapters = computed(() => {
  const result = []
  courseChapters.value.forEach(chapter => {
    chapter.sections.forEach(section => {
      result.push({
        id: section.id,
        title: section.title,
        startTime: section.startTime,
        endTime: section.endTime,
        watched: section.watched
      })
    })
  })
  return result
})

// 视频信息
const videoUrl = ref('')
const posterUrl = ref('')
const videoTitle = ref('')
const videoDescription = ref('')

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
  // 视频播放处理
}

// 视频暂停
const handleVideoPause = () => {
  // 视频暂停处理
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

// 初始化
onMounted(async () => {
  try {
    // 从API获取课程ID（这里暂时使用固定的课程ID，实际应该从路由参数获取）
    const courseId = 'smart_001' // TODO: 从 route.params.id 获取

    // 获取课程基本信息
    const courseResult = await api.getSmartCourseById(courseId)
    if (courseResult.success && courseResult.data) {
      const course = courseResult.data
      videoUrl.value = course.videoUrl || ''
      posterUrl.value = course.cover || ''
      videoTitle.value = course.title + ' - 完整课程'
      videoDescription.value = course.description || '暂无描述'
    }

    // 获取学生端课程目录
    const chaptersResult = await api.getStudentCourseChapters(courseId)
    if (chaptersResult.success && chaptersResult.data) {
      const chaptersData = chaptersResult.data.chapters || []
      // 将章节数据转换为带章节的结构（与原有数据结构兼容）
      courseChapters.value = [
        {
          id: 'course_all',
          title: '完整课程',
          sections: chaptersData.map(chapter => ({
            id: chapter.id,
            title: chapter.title,
            startTime: chapter.startTime,
            endTime: chapter.endTime,
            watched: false
          }))
        }
      ]
    } else {
      courseChapters.value = []
    }

    // 加载学习进度
    await studentStore.fetchProgress()

    // 加载提问历史
    await studentStore.fetchQaHistory()

    // 加载本地笔记
    studentStore.loadNotesFromLocal()

    // 设置默认章节
    if (flatChapters.value.length > 0) {
      handleSelectChapter(flatChapters.value[0].id)
    }
  } catch (error) {
    console.error('加载课程数据失败:', error)
    ElMessage.error('加载课程数据失败')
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
</style>
