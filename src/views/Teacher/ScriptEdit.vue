<template>
  <div class="script-edit-page">
    <!-- 页面标题区 -->
    <div class="page-header">
      <el-button :icon="ArrowLeft" @click="goBack" circle class="back-btn" />
      <h2>编辑脚本</h2>
      <span v-if="courseStore.currentSmartCourse" class="course-name">{{ courseStore.currentSmartCourse.title }}</span>
    </div>

    <!-- 步骤进度 -->
    <div class="steps-wrapper">
      <el-steps :active="currentStep" finish-status="success" class="steps-nav" simple>
        <el-step title="上传资料" />
        <el-step title="知识结构" />
        <el-step title="编辑脚本" />
        <el-step title="生成视频" />
      </el-steps>
    </div>

    <!-- 主体内容 -->
    <el-card class="content-card" shadow="never">
      <!-- 工具栏 -->
      <div class="toolbar">
        <div class="toolbar-left">
          <span class="course-title">{{ courseTitle }}</span>
        </div>
        <div class="toolbar-right">
          <el-button :icon="MagicStick" @click="handleRegenerateScript" :loading="generating">AI 重新生成脚本</el-button>
          <el-button :icon="Check" @click="handleSaveScript" :loading="saving">保存脚本</el-button>
          <el-button type="primary" :icon="VideoCamera" @click="handleConfirmScript" :loading="confirming">确认，生成视频</el-button>
        </div>
      </div>

      <!-- WangEditor 富文本编辑器 -->
      <div class="editor-wrapper">
        <div class="editor-container">
          <Toolbar
            class="editor-toolbar"
            :editor="editorRef"
            :defaultConfig="toolbarConfig"
            mode="default"
          />
          <Editor
            class="editor-content"
            :style="{ height: editorHeight + 'px' }"
            v-model="valueHtml"
            :defaultConfig="editorConfig"
            mode="default"
            @onCreated="handleCreated"
          />
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, shallowRef, onMounted, onBeforeUnmount, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowLeft, MagicStick, VideoCamera, Check } from '@element-plus/icons-vue'
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
import { useCourseStore } from '@/stores/course'
import api from '@/api'
import '@wangeditor/editor/dist/css/style.css'

const router = useRouter()
const route = useRoute()
const courseStore = useCourseStore()

// 编辑器实例，必须用 shallowRef
const editorRef = shallowRef()
const valueHtml = ref('')
const editorHeight = ref(500)
const loading = ref(false)
const generating = ref(false)
const saving = ref(false)
const confirming = ref(false)

// 计算当前步骤
// 脚本编辑页面：步骤固定为 2（编辑脚本）
const currentStep = 2

// 课程标题
const courseTitle = computed(() => {
  return courseStore.currentSmartCourse?.title || '加载中...'
})

// 工具栏配置
const toolbarConfig = {
  excludeKeys: []
}

// 编辑器配置
const editorConfig = {
  placeholder: '请输入脚本内容...',
  MENU_CONF: {}
}

/**
 * 编辑器创建完成
 */
const handleCreated = (editor) => {
  editorRef.value = editor
}

/**
 * 加载脚本
 */
const loadScript = async () => {
  loading.value = true
  try {
    // 设置当前课程ID
    courseStore.setCurrentSmartCourse(route.params.id)

    // 从后端获取脚本
    const result = await api.getScript(route.params.id)
    if (result.success && result.data) {
      valueHtml.value = result.data.script || ''
    }

    // 如果没有脚本内容，调用 AI 生成
    if (!valueHtml.value) {
      await handleRegenerateScript()
    }
  } catch (error) {
    ElMessage.error('加载脚本失败')
  } finally {
    loading.value = false
  }
}

/**
 * AI 重新生成脚本
 */
const handleRegenerateScript = async () => {
  generating.value = true
  try {
    const result = await courseStore.generateScriptByAi()
    if (result?.success) {
      valueHtml.value = result.data.script
      ElMessage.success('脚本重新生成成功')
    } else {
      ElMessage.error(result?.message || '生成脚本失败')
    }
  } catch (error) {
    console.error('生成脚本失败:', error)
    ElMessage.error('生成脚本失败')
  } finally {
    generating.value = false
  }
}

/**
 * 手动保存脚本
 */
const handleSaveScript = async () => {
  if (!valueHtml.value) {
    ElMessage.warning('请先输入脚本内容')
    return
  }

  saving.value = true
  try {
    const result = await courseStore.updateRichScript(valueHtml.value)
    if (result?.success) {
      ElMessage.success('脚本已保存')
    } else {
      ElMessage.error('保存失败')
    }
  } finally {
    saving.value = false
  }
}

/**
 * 确认脚本，进入视频生成阶段
 */
const handleConfirmScript = async () => {
  if (!valueHtml.value) {
    ElMessage.warning('请先输入脚本内容')
    return
  }

  confirming.value = true
  try {
    // 先保存脚本
    const saveResult = await courseStore.updateRichScript(valueHtml.value)
    if (!saveResult?.success) {
      ElMessage.error('保存脚本失败')
      return
    }

    // 确认脚本，更新状态
    const confirmResult = await courseStore.confirmScript()
    if (confirmResult?.success) {
      ElMessage.success('脚本已确认，进入视频生成阶段')
      setTimeout(() => {
        router.push(`/teacher/course/${route.params.id}/play`)
      }, 500)
    } else {
      ElMessage.error(confirmResult?.message || '确认失败')
    }
  } finally {
    confirming.value = false
  }
}

/**
 * 返回知识结构编辑页
 */
const goBack = () => {
  // 如果有未保存的内容，提示用户
  if (valueHtml.value !== courseStore.currentSmartCourse?.richScript) {
    ElMessageBox.confirm('有未保存的更改，确定要离开吗？', '提示', {
      confirmButtonText: '确定离开',
      cancelButtonText: '继续编辑',
      type: 'warning'
    }).then(() => {
      router.push(`/teacher/course/${route.params.id}/edit`)
    }).catch(() => {})
  } else {
    router.push(`/teacher/course/${route.params.id}/edit`)
  }
}

/**
 * 组件销毁时清理
 */
onBeforeUnmount(() => {
  // 销毁编辑器
  const editor = editorRef.value
  if (editor == null) return
  editor.destroy()
})

/**
 * 组件挂载时加载数据
 */
onMounted(() => {
  loadScript()
})
</script>

<style scoped>
.script-edit-page {
  width: 100%;
}

.page-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.page-header h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #1A5EB2;
}

.course-name {
  font-size: 14px;
  color: #909399;
  margin-left: 8px;
  font-weight: 400;
}

.back-btn {
  width: 36px;
  height: 36px;
}

.steps-wrapper {
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e4e7ed;
}

.steps-nav {
  font-size: 13px;
}

.steps-nav :deep(.el-step__title) {
  font-size: 13px;
}

.content-card {
  border-radius: 8px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f2f5;
}

.toolbar-left {
  display: flex;
  align-items: center;
}

.course-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.toolbar-right {
  display: flex;
  gap: 12px;
}

.editor-wrapper {
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  overflow: hidden;
  min-height: 550px;
}

.editor-container {
  border: 1px solid #ccc;
}

.editor-toolbar {
  border-bottom: 1px solid #e4e7ed;
  background: #fafbfc;
}

.editor-content {
  overflow-y: auto;
}
</style>
