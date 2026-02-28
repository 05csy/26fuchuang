<template>
  <div class="knowledge-page-container">
    <el-card shadow="never" class="content-card">
      <div class="page-header">
        <el-breadcrumb separator="/">
          <el-breadcrumb-item :to="{ path: '/teacher/workspace' }">工作空间</el-breadcrumb-item>
          <el-breadcrumb-item>知识结构</el-breadcrumb-item>
        </el-breadcrumb>
        <h2>知识结构</h2>
      </div>

      <KnowledgeTree
        :tree-data="courseStore.knowledgeTree"
        :loading="courseStore.loading"
        @confirm="handleConfirm"
      />
    </el-card>
  </div>
</template>

<script setup>
/* eslint-disable vue/multi-word-component-names */
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCourseStore } from '@/stores/course'
import { ElMessage } from 'element-plus'
import KnowledgeTree from '@/components/Teacher/KnowledgeTree.vue'

const router = useRouter()
const courseStore = useCourseStore()

const handleConfirm = () => {
  ElMessage.success('知识点已确认，将进入脚本编辑阶段')
  setTimeout(() => {
    router.push('/teacher/script')
  }, 500)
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

.content-card {
  border-radius: 8px;
}
</style>
