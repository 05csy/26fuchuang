import { defineStore } from 'pinia'
import { ref } from 'vue'
import * as api from '@/api'

export const useCourseStore = defineStore('course', () => {
  // 当前课程ID
  const currentCourseId = ref('course_001')

  // 课程资料列表
  const materials = ref([])

  // 知识点树数据
  const knowledgeTree = ref(null)

  // 脚本内容
  const script = ref('')

  // 智课配置
  const courseConfig = ref({
    speed: 'standard',
    tone: 'formal',
    voice: 'male',
    template: 'default'
  })

  // 视频预览信息
  const videoPreview = ref(null)

  // 统计数据
  const dashboardData = ref(null)

  // 加载状态
  const loading = ref(false)

  // 当前选中的标签页
  const currentTab = ref('materials')

  // 获取课程资料列表
  const fetchMaterials = async () => {
    loading.value = true
    try {
      const result = await api.getCourseMaterials(currentCourseId.value)
      if (result.success) {
        materials.value = result.data.materials
      }
    } finally {
      loading.value = false
    }
  }

  // 上传课件
  const uploadMaterial = async (file) => {
    loading.value = true
    try {
      const result = await api.uploadFile(file)
      if (result.success) {
        materials.value.push({
          id: result.data.fileId,
          name: result.data.fileName,
          type: file.name.split('.').pop(),
          size: result.data.fileSize,
          sizeFormatted: formatFileSize(result.data.fileSize),
          uploadTime: result.data.uploadTime,
          status: 'pending'
        })
        return result
      }
    } finally {
      loading.value = false
    }
  }

  // 获取知识点树
  const fetchKnowledgeTree = async () => {
    loading.value = true
    try {
      const result = await api.getKnowledgeTree(currentCourseId.value)
      if (result.success) {
        knowledgeTree.value = result.data.tree
        return result
      }
    } finally {
      loading.value = false
    }
  }

  // 更新知识点树
  const updateKnowledgeTree = async (treeData) => {
    loading.value = true
    try {
      const result = await api.updateKnowledgeTree(currentCourseId.value, treeData)
      if (result.success) {
        knowledgeTree.value = treeData
      }
      return result
    } finally {
      loading.value = false
    }
  }

  // 获取脚本
  const fetchScript = async () => {
    loading.value = true
    try {
      const result = await api.getScript(currentCourseId.value)
      if (result.success) {
        script.value = result.data.script
      }
      return result
    } finally {
      loading.value = false
    }
  }

  // 更新脚本
  const updateScript = async (newScript) => {
    loading.value = true
    try {
      const result = await api.updateScript(currentCourseId.value, newScript)
      if (result.success) {
        script.value = newScript
      }
      return result
    } finally {
      loading.value = false
    }
  }

  // 提交智课配置
  const submitConfig = async (config) => {
    loading.value = true
    try {
      const result = await api.submitCourseConfig(currentCourseId.value, config)
      if (result.success) {
        courseConfig.value = { ...courseConfig.value, ...config }
      }
      return result
    } finally {
      loading.value = false
    }
  }

  // 获取视频预览
  const fetchVideoPreview = async () => {
    loading.value = true
    try {
      const result = await api.getVideoPreview(currentCourseId.value)
      if (result.success) {
        videoPreview.value = result.data
      }
      return result
    } finally {
      loading.value = false
    }
  }

  // 获取统计数据
  const fetchDashboardData = async () => {
    loading.value = true
    try {
      const result = await api.getDashboardData(currentCourseId.value)
      if (result.success) {
        dashboardData.value = result.data
      }
      return result
    } finally {
      loading.value = false
    }
  }

  // 格式化文件大小
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
  }

  // 设置当前标签页
  const setCurrentTab = (tab) => {
    currentTab.value = tab
  }

  // 获取资料状态
  const getMaterialStatus = (materialId) => {
    const material = materials.value.find(m => m.id === materialId)
    return material?.status || 'pending'
  }

  return {
    currentCourseId,
    materials,
    knowledgeTree,
    script,
    courseConfig,
    videoPreview,
    dashboardData,
    loading,
    currentTab,
    fetchMaterials,
    uploadMaterial,
    fetchKnowledgeTree,
    updateKnowledgeTree,
    fetchScript,
    updateScript,
    submitConfig,
    fetchVideoPreview,
    fetchDashboardData,
    setCurrentTab,
    getMaterialStatus
  }
})
