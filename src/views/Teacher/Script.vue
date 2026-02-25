<template>
  <div class="script-page-container">
    <div class="page-content">
      <!-- 主内容区 -->
      <div class="main-content" :class="{ 'with-ai-chat': !aiChatCollapsed, 'ai-collapsed': aiChatCollapsed }">
        <el-card shadow="never" class="content-card">
          <div class="page-header">
            <el-breadcrumb separator="/">
              <el-breadcrumb-item :to="{ path: '/teacher/workspace' }">工作空间</el-breadcrumb-item>
              <el-breadcrumb-item>脚本编辑</el-breadcrumb-item>
            </el-breadcrumb>
            <h2>课程脚本编辑</h2>
          </div>

          <WangEditor
            :content="courseStore.script"
            :loading="courseStore.loading"
            @save="handleSaveScript"
            ref="editorRef"
          />
        </el-card>
      </div>

      <!-- 右侧对话区 -->
      <div class="ai-chat-section" :class="{ 'collapsed': aiChatCollapsed }">
        <CollapsibleAiChat
          context="script"
          @response="handleAiResponse"
          @collapse="handleAiChatCollapse"
          ref="chatPanelRef"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
/* eslint-disable vue/multi-word-component-names */
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCourseStore } from '@/stores/course'
import { ElMessage } from 'element-plus'
import WangEditor from '@/components/Teacher/WangEditor.vue'
import CollapsibleAiChat from '@/components/Teacher/CollapsibleAiChat.vue'

const router = useRouter()
const courseStore = useCourseStore()

const editorRef = ref(null)
const chatPanelRef = ref(null)
const aiChatCollapsed = ref(false)

const handleSaveScript = async (scriptContent) => {
  try {
    const result = await courseStore.updateScript(scriptContent)
    if (result) {
      ElMessage.success('脚本保存成功！')
      setTimeout(() => {
        router.push('/teacher/style')
      }, 1000)
    }
  } catch {
    ElMessage.error('脚本保存失败，请重试')
  }
}

const handleAiResponse = () => {
  // Handle AI response
}

const handleAiChatCollapse = (collapsed) => {
  aiChatCollapsed.value = collapsed
}

onMounted(async () => {
  if (!courseStore.script) {
    await courseStore.fetchScript()
  }
})
</script>

<style scoped>
.script-page-container {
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

.page-content {
  display: flex;
  position: relative;
  height: calc(100vh - 120px);
}

.main-content {
  flex: 1;
  min-width: 0;
  transition: all 0.3s;
}

.main-content.with-ai-chat {
  margin-right: 380px;
}

/* 当AI助手收起时，main-content需要留出空间避免被遮挡 */
.main-content.ai-collapsed {
  margin-right: 60px;
}

.ai-chat-section {
  position: absolute;
  right: 0;
  top: 0;
  bottom: 0;
  width: 360px;
  transition: all 0.3s;
  z-index: 10;
}

.ai-chat-section.collapsed {
  width: 60px;
}

.content-card {
  border-radius: 8px;
  height: 100%;
}
</style>
