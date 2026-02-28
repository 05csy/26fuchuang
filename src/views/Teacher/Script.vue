<template>
  <div class="script-page-container">
    <el-card shadow="never" class="content-card">
      <div class="page-header">
        <el-breadcrumb separator="/">
          <el-breadcrumb-item :to="{ path: '/teacher/workspace' }">工作空间</el-breadcrumb-item>
          <el-breadcrumb-item>脚本编辑</el-breadcrumb-item>
        </el-breadcrumb>
        <h2>课程脚本编辑</h2>
      </div>

      <ScriptEditor
        :script="courseStore.script"
        :loading="courseStore.loading"
        @save="handleSaveScript"
        ref="scriptEditorRef"
      />
    </el-card>
  </div>
</template>

<script setup>
/* eslint-disable vue/multi-word-component-names */
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCourseStore } from '@/stores/course'
import { ElMessage } from 'element-plus'
import ScriptEditor from '@/components/Teacher/ScriptEditor.vue'

const router = useRouter()
const courseStore = useCourseStore()

const scriptEditorRef = ref(null)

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

onMounted(async () => {
  if (!courseStore.script) {
    await courseStore.fetchScript()
  }
})
</script>

<style scoped>
.script-page-container {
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
