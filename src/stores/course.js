import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import * as api from '@/api'

export const useCourseStore = defineStore('course', () => {
  // ==================== 智课项目相关状态 ====================

  // 智课项目列表
  const smartCourses = ref([])

  // 当前编辑的智课项目ID
  const currentSmartCourseId = ref(null)

  // 当前编辑的智课项目详情
  const currentSmartCourse = ref(null)

  // 加载状态
  const loading = ref(false)

  // ==================== 计算属性 ====================

  /**
   * 当前课程对应的步骤索引（0-3）
   */
  const currentStep = computed(() => {
    if (!currentSmartCourse.value) return 0
    const status = currentSmartCourse.value.status
    const stepMap = {
      'draft': 0,
      'uploaded': 1,
      'knowledge_editing': 1,
      'script_editing': 2,
      'completed': 3
    }
    return stepMap[status] ?? 0
  })

  /**
   * 当前课程状态的描述
   */
  const statusText = computed(() => {
    if (!currentSmartCourse.value) return ''
    const status = currentSmartCourse.value.status
    const textMap = {
      'draft': '草稿',
      'uploaded': '已上传',
      'knowledge_editing': '编辑知识结构',
      'script_editing': '编辑脚本',
      'completed': '已完成'
    }
    return textMap[status] ?? '未知状态'
  })

  /**
   * 是否可以进入知识结构编辑
   */
  const canEditKnowledge = computed(() => {
    const status = currentSmartCourse.value?.status
    return status === 'uploaded' || status === 'knowledge_editing'
  })

  /**
   * 是否可以进入脚本编辑
   */
  const canEditScript = computed(() => {
    const status = currentSmartCourse.value?.status
    return status === 'script_editing' || canEditKnowledge.value
  })

  /**
   * 是否可以生成视频
   */
  const canGenerateVideo = computed(() => {
    const status = currentSmartCourse.value?.status
    return status === 'script_editing' || status === 'completed'
  })

  // ==================== 智课项目操作 ====================

  /**
   * 获取智课项目列表
   */
  const fetchSmartCourseList = async () => {
    loading.value = true
    try {
      const result = await api.getSmartCourseList()
      if (result.success) {
        smartCourses.value = result.data.courses
      }
      return result
    } finally {
      loading.value = false
    }
  }

  /**
   * 根据ID获取智课项目详情
   * @param {string} courseId - 智课项目ID
   */
  const fetchSmartCourseById = async (courseId) => {
    loading.value = true
    try {
      const result = await api.getSmartCourseById(courseId)
      if (result.success) {
        currentSmartCourse.value = result.data
        currentSmartCourseId.value = courseId
      }
      return result
    } finally {
      loading.value = false
    }
  }

  /**
   * 创建新的智课项目
   * @param {Object} courseData - 智课项目数据 { title, cover, files, config }
   */
  const createSmartCourse = async (courseData) => {
    loading.value = true
    try {
      const result = await api.createSmartCourse(courseData)
      if (result.success) {
        // 创建成功后，设置当前课程ID
        currentSmartCourseId.value = result.data.id
        currentSmartCourse.value = result.data
        // 刷新列表
        await fetchSmartCourseList()
      }
      return result
    } finally {
      loading.value = false
    }
  }

  /**
   * 更新智课项目
   * @param {string} courseId - 智课项目ID
   * @param {Object} updates - 更新数据
   */
  const updateSmartCourseData = async (courseId, updates) => {
    loading.value = true
    try {
      const result = await api.updateSmartCourse(courseId, updates)
      if (result.success) {
        // 更新当前项目
        if (currentSmartCourse.value && currentSmartCourse.value.id === courseId) {
          currentSmartCourse.value = { ...currentSmartCourse.value, ...updates }
        }
        // 刷新列表
        await fetchSmartCourseList()
      }
      return result
    } finally {
      loading.value = false
    }
  }

  /**
   * 更新课程状态
   * @param {string} courseId - 智课项目ID
   * @param {string} newStatus - 新状态
   * @param {string} stepName - 完成的步骤名称
   */
  const updateCourseStatus = async (courseId, newStatus, stepName) => {
    loading.value = true
    try {
      const result = await api.updateCourseStatus(courseId, newStatus, stepName)
      if (result.success) {
        // 更新当前项目状态
        if (currentSmartCourse.value && currentSmartCourse.value.id === courseId) {
          currentSmartCourse.value.status = newStatus
          if (stepName && !currentSmartCourse.value.stepCompletedAt) {
            currentSmartCourse.value.stepCompletedAt = {}
          }
          if (stepName) {
            currentSmartCourse.value.stepCompletedAt[stepName] = new Date().toISOString()
          }
        }
        // 刷新列表
        await fetchSmartCourseList()
      }
      return result
    } finally {
      loading.value = false
    }
  }

  /**
   * 删除智课项目（教师端删除，学生端同步消失）
   * @param {string} courseId - 智课项目ID
   */
  const deleteSmartCourse = async (courseId) => {
    loading.value = true
    try {
      const result = await api.deleteSmartCourse(courseId)
      if (result.success) {
        // 如果删除的是当前项目，清空当前项目
        if (currentSmartCourseId.value === courseId) {
          currentSmartCourseId.value = null
          currentSmartCourse.value = null
        }
        // 刷新列表
        await fetchSmartCourseList()
      }
      return result
    } finally {
      loading.value = false
    }
  }

  /**
   * 上传智课项目文件（支持多文件）
   * @param {string} courseId - 智课项目ID
   * @param {Array<File>} files - 文件数组
   */
  const uploadSmartCourseFiles = async (courseId, files) => {
    loading.value = true
    try {
      const result = await api.uploadSmartCourseFiles(courseId, files)
      if (result.success) {
        // 更新当前项目的文件列表
        if (currentSmartCourse.value && currentSmartCourse.value.id === courseId) {
          currentSmartCourse.value.files = [
            ...currentSmartCourse.value.files,
            ...result.data.files
          ]
        }
        // 刷新项目详情
        await fetchSmartCourseById(courseId)
      }
      return result
    } finally {
      loading.value = false
    }
  }

  /**
   * 设置当前智课项目
   * @param {string} courseId - 智课项目ID
   */
  const setCurrentSmartCourse = (courseId) => {
    currentSmartCourseId.value = courseId
    // 从列表中找到基本信息，但需要fetchSmartCourseById获取完整数据
    const course = smartCourses.value.find(c => c.id === courseId)
    if (course) {
      currentSmartCourse.value = { ...course }
    }
  }

  /**
   * AI 解析知识点树
   * @param {string} courseId - 课程ID
   */
  const parseKnowledgeTree = async (courseId) => {
    loading.value = true
    try {
      const result = await api.parseKnowledgeTree(courseId)
      if (result.success && currentSmartCourse.value?.id === courseId) {
        currentSmartCourse.value.knowledgeTree = result.data.tree
        currentSmartCourse.value.status = api.COURSE_STATUS.KNOWLEDGE_EDITING
      }
      return result
    } finally {
      loading.value = false
    }
  }

  /**
   * 更新当前项目的知识点树
   * @param {Object} treeData - 知识点树数据
   */
  const updateKnowledgeTree = async (treeData) => {
    if (!currentSmartCourseId.value) return null

    loading.value = true
    try {
      // 更新本地状态
      currentSmartCourse.value.knowledgeTree = treeData

      // 调用API更新
      const result = await api.updateKnowledgeTree(currentSmartCourseId.value, treeData)

      if (result.success) {
        // 刷新项目详情
        await fetchSmartCourseById(currentSmartCourseId.value)
      }
      return result
    } finally {
      loading.value = false
    }
  }

  /**
   * 确认知识点结构，进入脚本编辑阶段
   */
  const confirmKnowledgeTree = async () => {
    if (!currentSmartCourseId.value) return null

    loading.value = true
    try {
      const result = await api.confirmKnowledgeTree(currentSmartCourseId.value)
      if (result.success) {
        // 更新本地状态
        currentSmartCourse.value.status = api.COURSE_STATUS.SCRIPT_EDITING
        if (!currentSmartCourse.value.stepCompletedAt) {
          currentSmartCourse.value.stepCompletedAt = {}
        }
        currentSmartCourse.value.stepCompletedAt.knowledge = new Date().toISOString()

        // 刷新列表数据
        await fetchSmartCourseList()
      }
      return result
    } finally {
      loading.value = false
    }
  }

  /**
   * AI 生成课程脚本
   */
  const generateScriptByAi = async () => {
    if (!currentSmartCourseId.value) return null

    loading.value = true
    try {
      const result = await api.generateScriptByAi(currentSmartCourseId.value)
      if (result.success) {
        currentSmartCourse.value.richScript = result.data.script
      }
      return result
    } finally {
      loading.value = false
    }
  }

  /**
   * 更新当前项目的富文本脚本
   * @param {string} script - 富文本脚本内容
   */
  const updateRichScript = async (script) => {
    if (!currentSmartCourseId.value) return null

    loading.value = true
    try {
      // 更新本地状态
      currentSmartCourse.value.richScript = script

      // 调用API更新
      const result = await api.updateScript(currentSmartCourseId.value, script)

      return result
    } finally {
      loading.value = false
    }
  }

  /**
   * 确认脚本，生成视频
   */
  const confirmScript = async () => {
    if (!currentSmartCourseId.value) return null

    loading.value = true
    try {
      const result = await api.confirmScript(currentSmartCourseId.value)
      if (result.success) {
        // 更新本地状态
        currentSmartCourse.value.status = api.COURSE_STATUS.COMPLETED
        currentSmartCourse.value.videoUrl = '' // 不使用外部视频URL
        if (!currentSmartCourse.value.stepCompletedAt) {
          currentSmartCourse.value.stepCompletedAt = {}
        }
        currentSmartCourse.value.stepCompletedAt.script = new Date().toISOString()

        // 刷新列表数据，确保工作空间显示最新状态
        await fetchSmartCourseList()
      }
      return result
    } finally {
      loading.value = false
    }
  }

  /**
   * 生成视频
   * @param {Object} config - 视频生成配置
   */
  const generateVideo = async (config) => {
    if (!currentSmartCourseId.value) return null

    loading.value = true
    try {
      const result = await api.generateVideoFromScript(currentSmartCourseId.value, config)
      if (result.success) {
        // 更新本地状态
        currentSmartCourse.value.videoUrl = result.data.videoUrl
        currentSmartCourse.value.status = api.COURSE_STATUS.COMPLETED
        if (!currentSmartCourse.value.stepCompletedAt) {
          currentSmartCourse.value.stepCompletedAt = {}
        }
        currentSmartCourse.value.stepCompletedAt.video = new Date().toISOString()
        // 刷新列表
        await fetchSmartCourseList()
      }
      return result
    } finally {
      loading.value = false
    }
  }

  /**
   * 提交智课（发布给学生）
   */
  const submitSmartCourse = async () => {
    if (!currentSmartCourseId.value) return null

    loading.value = true
    try {
      const result = await api.submitSmartCourse(currentSmartCourseId.value)
      if (result.success) {
        currentSmartCourse.value.status = api.COURSE_STATUS.COMPLETED
        await fetchSmartCourseList()
      }
      return result
    } finally {
      loading.value = false
    }
  }

  /**
   * 清空当前项目
   */
  const clearCurrentSmartCourse = () => {
    currentSmartCourseId.value = null
    currentSmartCourse.value = null
  }

  /**
   * 格式化文件大小
   * @param {number} bytes - 字节数
   * @returns {string} 格式化后的文件大小
   */
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
  }

  // 导出所有状态和方法
  return {
    // 状态
    smartCourses,
    currentSmartCourseId,
    currentSmartCourse,
    loading,

    // 计算属性
    currentStep,
    statusText,
    canEditKnowledge,
    canEditScript,
    canGenerateVideo,

    // 智课项目操作
    fetchSmartCourseList,
    fetchSmartCourseById,
    createSmartCourse,
    updateSmartCourseData,
    updateCourseStatus,
    deleteSmartCourse,
    uploadSmartCourseFiles,
    setCurrentSmartCourse,
    clearCurrentSmartCourse,

    // 知识点操作
    parseKnowledgeTree,
    updateKnowledgeTree,
    confirmKnowledgeTree,

    // 脚本操作
    generateScriptByAi,
    updateRichScript,
    confirmScript,

    // 视频操作
    generateVideo,
    submitSmartCourse,

    // 工具方法
    formatFileSize
  }
})
