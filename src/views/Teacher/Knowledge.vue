<template>
  <div class="knowledge-page-container">
    <div class="page-content">
      <!-- 主内容区 -->
      <div class="main-content" :class="{ 'with-ai-chat': !aiChatCollapsed, 'ai-collapsed': aiChatCollapsed }">
        <el-card shadow="never" class="content-card">
          <div class="page-header">
            <el-breadcrumb separator="/">
              <el-breadcrumb-item :to="{ path: '/teacher/workspace' }">工作空间</el-breadcrumb-item>
              <el-breadcrumb-item>知识结构</el-breadcrumb-item>
            </el-breadcrumb>
            <h2>知识结构</h2>
          </div>

          <KnowledgeTree
            :tree-data="localTreeData"
            :loading="courseStore.loading"
            @confirm="handleConfirm"
            @update="handleUpdateTree"
            @back="handleBack"
          />
        </el-card>
      </div>

      <!-- 右侧对话区 -->
      <div class="ai-chat-section" :class="{ 'collapsed': aiChatCollapsed }">
        <CollapsibleAiChat
          context="knowledge"
          @response="handleAiResponse"
          @collapse="handleAiChatCollapse"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
/* eslint-disable vue/multi-word-component-names */
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useCourseStore } from '@/stores/course'
import { ElMessage } from 'element-plus'
import KnowledgeTree from '@/components/Teacher/KnowledgeTree.vue'
import CollapsibleAiChat from '@/components/Teacher/CollapsibleAiChat.vue'

const router = useRouter()
const courseStore = useCourseStore()

const localTreeData = ref([])
const aiChatCollapsed = ref(false)

// 监听store中的数据变化
watch(() => courseStore.knowledgeTree, (newVal) => {
  if (newVal) {
    localTreeData.value = JSON.parse(JSON.stringify(newVal))
  }
}, { immediate: true, deep: true })

// 更新知识树
const handleUpdateTree = (newData) => {
  localTreeData.value = newData
}

// 返回
const handleBack = () => {
  router.push('/teacher/workspace')
}

// 确认
const handleConfirm = async () => {
  try {
    const result = await courseStore.updateKnowledgeTree(localTreeData.value)
    if (result) {
      ElMessage.success('知识结构已保存，将进入脚本编辑阶段')
      setTimeout(() => {
        router.push('/teacher/script')
      }, 500)
    }
  } catch (error) {
    ElMessage.error('保存失败，请重试')
  }
}

// AI响应处理
const handleAiResponse = () => {
  // Handle AI response
}

// AI助手收起状态变化
const handleAiChatCollapse = (collapsed) => {
  aiChatCollapsed.value = collapsed
}

onMounted(() => {
  if (!courseStore.knowledgeTree) {
    courseStore.fetchKnowledgeTree()
  }
})
</script>

<style scoped>
.knowledge-page-container {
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
