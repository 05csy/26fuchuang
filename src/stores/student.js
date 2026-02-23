import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import * as api from '@/api'

export const useStudentStore = defineStore('student', () => {
  // 当前课程ID
  const currentCourseId = ref('course_001')
  const currentUserId = ref('student_001')

  // 学习进度数据
  const progressData = ref(null)

  // 提问历史
  const qaHistory = ref([])

  // 笔记列表
  const notes = ref([])

  // 目录展开状态
  const catalogCollapsed = ref(false)

  // 当前播放章节
  const currentChapterId = ref(null)

  // 加载状态
  const loading = ref(false)

  // 获取学习进度
  const fetchProgress = async () => {
    loading.value = true
    try {
      const result = await api.getStudentProgress(currentUserId.value, currentCourseId.value)
      if (result.success) {
        progressData.value = result.data
        return result
      }
    } finally {
      loading.value = false
    }
  }

  // 获取提问历史
  const fetchQaHistory = async () => {
    loading.value = true
    try {
      const result = await api.getQaHistory(currentUserId.value, currentCourseId.value)
      if (result.success) {
        qaHistory.value = result.data.history
        return result
      }
    } finally {
      loading.value = false
    }
  }

  // 添加笔记
  const addNote = async (note) => {
    loading.value = true
    try {
      const result = await api.addNote(currentUserId.value, currentCourseId.value, note)
      if (result.success) {
        notes.value.push(result.data)
        // 持久化到 localStorage
        saveNotesToLocal()
        return result
      }
    } finally {
      loading.value = false
    }
  }

  // 删除笔记
  const deleteNote = (noteId) => {
    const index = notes.value.findIndex(n => n.id === noteId)
    if (index !== -1) {
      notes.value.splice(index, 1)
      saveNotesToLocal()
    }
  }

  // 保存笔记到 localStorage
  const saveNotesToLocal = () => {
    try {
      localStorage.setItem(`student_notes_${currentCourseId.value}`, JSON.stringify(notes.value))
    } catch (error) {
      console.error('Failed to save notes:', error)
    }
  }

  // 从 localStorage 加载笔记
  const loadNotesFromLocal = () => {
    try {
      const saved = localStorage.getItem(`student_notes_${currentCourseId.value}`)
      if (saved) {
        notes.value = JSON.parse(saved)
      }
    } catch (error) {
      console.error('Failed to load notes:', error)
    }
  }

  // 更新知识点掌握状态
  const updateKnowledgeMastery = (knowledgeId, status) => {
    if (!progressData.value) return

    const item = progressData.value.knowledgeMastery.find(k => k.knowledgeId === knowledgeId)
    if (item) {
      item.status = status
      // 根据状态设置置信度
      const confidenceMap = {
        mastered: 90,
        learning: 60,
        not_started: 0
      }
      item.confidence = confidenceMap[status] || 0
    }
  }

  // 切换目录展开/收缩
  const toggleCatalog = () => {
    catalogCollapsed.value = !catalogCollapsed.value
  }

  // 设置当前章节
  const setCurrentChapter = (chapterId) => {
    currentChapterId.value = chapterId
  }

  // 计算属性
  const overallProgress = computed(() => {
    return progressData.value?.overallProgress || 0
  })

  const remainingTime = computed(() => {
    return progressData.value?.remainingTimeFormatted || '00:00'
  })

  const completedChapters = computed(() => {
    return progressData.value?.completedChapters || []
  })

  const masteredKnowledgeCount = computed(() => {
    if (!progressData.value) return 0
    return progressData.value.knowledgeMastery.filter(k => k.status === 'mastered').length
  })

  const learningKnowledgeCount = computed(() => {
    if (!progressData.value) return 0
    return progressData.value.knowledgeMastery.filter(k => k.status === 'learning').length
  })

  return {
    currentCourseId,
    currentUserId,
    progressData,
    qaHistory,
    notes,
    catalogCollapsed,
    currentChapterId,
    loading,
    overallProgress,
    remainingTime,
    completedChapters,
    masteredKnowledgeCount,
    learningKnowledgeCount,
    fetchProgress,
    fetchQaHistory,
    addNote,
    deleteNote,
    loadNotesFromLocal,
    updateKnowledgeMastery,
    toggleCatalog,
    setCurrentChapter
  }
})
