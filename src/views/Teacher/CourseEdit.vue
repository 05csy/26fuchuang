<template>
  <div class="knowledge-edit-page" @click="hideContextMenu">
    <!-- 页面标题区 -->
    <div class="page-header">
      <el-button @click="goBack" circle class="back-btn">
        <el-icon><ArrowLeft /></el-icon>
      </el-button>
      <h2>编辑知识结构</h2>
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
          <el-button type="primary" :icon="Plus" @click="addRootNode">添加根节点</el-button>
          <el-button :icon="Sort" @click="toggleExpandAll">{{ isAllExpanded ? '全部收起' : '全部展开' }}</el-button>
          <el-button :icon="MagicStick" @click="handleAiParse" :loading="aiParsing">AI 重新解析</el-button>
          <el-button :icon="RefreshRight" @click="resetTree">重置</el-button>
        </div>
        <div class="toolbar-right">
          <el-button type="success" :icon="Check" @click="handleConfirm" :loading="confirming">确认结构，生成脚本</el-button>
        </div>
      </div>

      <!-- 操作提示 -->
      <div class="tips-bar">
        <el-alert type="info" :closable="false" show-icon>
          <template #title>
            <span>操作提示：单击节点可编辑 | 双击节点添加子节点 | 右键显示更多操作 | 点击 +/- 展开/收起</span>
          </template>
        </el-alert>
      </div>

      <!-- 思维导图区域 -->
      <div class="mindmap-container">
        <div v-if="!treeData || treeData.length === 0" class="empty-tree">
          <el-empty description="暂无知识点结构">
            <el-button type="primary" :icon="MagicStick" @click="handleAiParse" :loading="aiParsing">AI 自动生成</el-button>
            <el-button @click="addRootNode" style="margin-left: 10px">手动添加</el-button>
          </el-empty>
        </div>

        <!-- 思维导图 -->
        <div v-else class="mindmap-chart">
          <MindMapNode
            v-for="(node, index) in treeData"
            :key="node.id"
            :node="node"
            :is-root="true"
            :is-last="index === treeData.length - 1"
            @toggle="toggleNode"
            @edit="editNode"
            @add-child="addChildNode"
            @delete="deleteNode"
            @context-menu="showContextMenu"
          />
        </div>
      </div>

      <!-- 右键菜单 -->
      <div
        v-show="contextMenuVisible"
        class="context-menu"
        :style="{ left: contextMenuX + 'px', top: contextMenuY + 'px' }"
        @click.stop
      >
        <div class="menu-item" @click="handleAddChild">
          <el-icon><Plus /></el-icon>
          <span>添加子节点</span>
        </div>
        <div class="menu-item" @click="handleEditNode">
          <el-icon><Edit /></el-icon>
          <span>编辑节点</span>
        </div>
        <div class="menu-divider"></div>
        <div class="menu-item danger" @click="handleDeleteNode">
          <el-icon><Delete /></el-icon>
          <span>删除节点</span>
        </div>
      </div>

      <!-- 编辑节点弹窗 -->
      <el-dialog
        v-model="editDialogVisible"
        :title="dialogTitle"
        width="500px"
        @close="handleEditDialogClose"
      >
        <el-form :model="editForm" label-width="80px">
          <el-form-item label="节点名称">
            <el-input v-model="editForm.label" placeholder="请输入知识点名称" maxlength="100" show-word-limit />
          </el-form-item>
          <el-form-item label="节点类型">
            <el-radio-group v-model="editForm.type">
              <el-radio value="chapter">章节</el-radio>
              <el-radio value="knowledge">知识点</el-radio>
              <el-radio value="point">要点</el-radio>
              <el-radio value="example">示例</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="editDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveNodeEdit">确定</el-button>
        </template>
      </el-dialog>
    </el-card>
  </div>
</template>

<script setup>
import { ref, provide, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowLeft, Plus, RefreshRight, Check, Sort, Edit, Delete, MagicStick } from '@element-plus/icons-vue'
import { useCourseStore } from '@/stores/course'
import MindMapNode from '@/components/Teacher/MindMapNode.vue'

const router = useRouter()
const route = useRoute()
const courseStore = useCourseStore()

const editDialogVisible = ref(false)
const dialogTitle = ref('添加节点')
const isAllExpanded = ref(true)
const aiParsing = ref(false)
const confirming = ref(false)
const hasUnsavedChanges = ref(false)

// 右键菜单
const contextMenuVisible = ref(false)
const contextMenuX = ref(0)
const contextMenuY = ref(0)
const selectedNodeId = ref(null)

// 计算当前步骤
// 知识结构编辑页面：步骤固定为 1（知识结构）
const currentStep = 1

// 节点类型配置
const nodeTypeConfig = {
  chapter: { label: '章节', color: '#5B8DEF', bgColor: '#F0F5FF', borderColor: '#B4D4FF', fontSize: '17px' },
  knowledge: { label: '知识点', color: '#52C41A', bgColor: '#F6FFED', borderColor: '#B7EB8F', fontSize: '15px' },
  point: { label: '要点', color: '#FA8C16', bgColor: '#FFF7E6', borderColor: '#FFD591', fontSize: '14px' },
  example: { label: '示例', color: '#722ED1', bgColor: '#F9F0FF', borderColor: '#D3ADF7', fontSize: '13px' }
}

provide('nodeTypeConfig', nodeTypeConfig)

// 树数据
const treeData = ref([])

// 编辑表单
const editForm = ref({
  id: '',
  label: '',
  type: 'knowledge',
  parentId: null
})

/**
 * 页面加载时初始化数据
 */
onMounted(async () => {
  const courseId = route.params.id
  courseStore.setCurrentSmartCourse(courseId)

  // 获取课程详情
  const result = await courseStore.fetchSmartCourseById(courseId)

  if (result?.success && courseStore.currentSmartCourse) {
    const course = courseStore.currentSmartCourse

    // 显示后端返回的知识树
    if (course.knowledgeTree && course.knowledgeTree.length > 0) {
      treeData.value = JSON.parse(JSON.stringify(course.knowledgeTree))
    }

    // 如果后端还没有知识树，调用 AI 解析
    if (!course.knowledgeTree || course.knowledgeTree.length === 0) {
      await handleAiParse()
    }
  }
})

/**
 * 生成唯一ID
 */
const generateId = () => 'node_' + Date.now() + '_' + Math.random().toString(36).slice(2, 11)

/**
 * AI 解析知识点树
 */
const handleAiParse = async () => {
  const courseId = route.params.id
  aiParsing.value = true
  try {
    const result = await courseStore.parseKnowledgeTree(courseId)
    if (result.success) {
      treeData.value = JSON.parse(JSON.stringify(result.data.tree))
      ElMessage.success('AI 解析成功，已生成知识点结构')
    } else {
      ElMessage.error(result.message || 'AI 解析失败')
    }
  } finally {
    aiParsing.value = false
  }
}

/**
 * 添加根节点
 */
const addRootNode = () => {
  editForm.value = {
    id: generateId(),
    label: '',
    type: 'chapter',
    parentId: null
  }
  dialogTitle.value = '添加根节点'
  editDialogVisible.value = true
}

/**
 * 切换全部展开/收起
 */
const toggleExpandAll = () => {
  const newExpanded = !isAllExpanded.value
  setAllExpanded(treeData.value, newExpanded)
  isAllExpanded.value = newExpanded
}

const setAllExpanded = (nodes, expanded) => {
  nodes.forEach(node => {
    node.expanded = expanded
    if (node.children && node.children.length > 0) {
      setAllExpanded(node.children, expanded)
    }
  })
}

/**
 * 重置树
 */
const resetTree = () => {
  ElMessageBox.confirm('确定要重置知识结构吗？所有未保存的更改将丢失。', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    treeData.value = []
    hasUnsavedChanges.value = true
    ElMessage.success('已重置知识结构')
  }).catch(() => {})
}

/**
 * 切换节点展开/收起
 */
const toggleNode = (nodeId) => {
  const node = findNode(treeData.value, nodeId)
  if (node) {
    node.expanded = !node.expanded
  }
}

/**
 * 编辑节点
 */
const editNode = (nodeId) => {
  const node = findNode(treeData.value, nodeId)
  if (node) {
    editForm.value = {
      id: node.id,
      label: node.label,
      type: node.type,
      parentId: null
    }
    dialogTitle.value = '编辑节点'
    editDialogVisible.value = true
  }
}

/**
 * 添加子节点
 */
const addChildNode = (parentId) => {
  const parent = findNode(treeData.value, parentId)
  if (parent) {
    let defaultType = 'knowledge'
    if (parent.type === 'knowledge') defaultType = 'point'
    if (parent.type === 'point') defaultType = 'example'

    editForm.value = {
      id: generateId(),
      label: '',
      type: defaultType,
      parentId: parentId
    }
    dialogTitle.value = '添加子节点'
    editDialogVisible.value = true
  }
}

/**
 * 删除节点
 */
const deleteNode = (nodeId) => {
  ElMessageBox.confirm('确定要删除该节点及其所有子节点吗？', '删除确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    removeNode(treeData.value, nodeId)
    hasUnsavedChanges.value = true
    ElMessage.success('节点已删除')
  }).catch(() => {})
}

/**
 * 查找节点
 */
const findNode = (nodes, id) => {
  for (const node of nodes) {
    if (node.id === id) return node
    if (node.children && node.children.length > 0) {
      const found = findNode(node.children, id)
      if (found) return found
    }
  }
  return null
}

/**
 * 递归删除节点
 */
const removeNode = (nodes, id) => {
  for (let i = 0; i < nodes.length; i++) {
    if (nodes[i].id === id) {
      nodes.splice(i, 1)
      return true
    }
    if (nodes[i].children && nodes[i].children.length > 0) {
      if (removeNode(nodes[i].children, id)) return true
    }
  }
  return false
}

/**
 * 显示右键菜单
 */
const showContextMenu = (event, nodeId) => {
  event.preventDefault()
  selectedNodeId.value = nodeId
  contextMenuX.value = event.clientX
  contextMenuY.value = event.clientY
  contextMenuVisible.value = true
}

/**
 * 隐藏右键菜单
 */
const hideContextMenu = () => {
  contextMenuVisible.value = false
}

/**
 * 右键菜单 - 添加子节点
 */
const handleAddChild = () => {
  if (selectedNodeId.value) {
    addChildNode(selectedNodeId.value)
  }
  hideContextMenu()
}

/**
 * 右键菜单 - 编辑节点
 */
const handleEditNode = () => {
  if (selectedNodeId.value) {
    editNode(selectedNodeId.value)
  }
  hideContextMenu()
}

/**
 * 右键菜单 - 删除节点
 */
const handleDeleteNode = () => {
  if (selectedNodeId.value) {
    deleteNode(selectedNodeId.value)
  }
  hideContextMenu()
}

/**
 * 关闭编辑弹窗
 */
const handleEditDialogClose = () => {
  editForm.value = { id: '', label: '', type: 'knowledge', parentId: null }
}

/**
 * 保存节点编辑
 */
const saveNodeEdit = () => {
  if (!editForm.value.label.trim()) {
    ElMessage.warning('请输入节点名称')
    return
  }

  if (editForm.value.parentId === null && dialogTitle.value === '添加根节点') {
    treeData.value.push({
      id: editForm.value.id,
      label: editForm.value.label,
      type: editForm.value.type,
      expanded: true,
      children: []
    })
    ElMessage.success('根节点已添加')
  } else if (editForm.value.parentId) {
    const parent = findNode(treeData.value, editForm.value.parentId)
    if (parent) {
      if (!parent.children) parent.children = []
      parent.children.push({
        id: editForm.value.id,
        label: editForm.value.label,
        type: editForm.value.type,
        expanded: true,
        children: []
      })
      parent.expanded = true
      ElMessage.success('子节点已添加')
    }
  } else {
    const node = findNode(treeData.value, editForm.value.id)
    if (node) {
      node.label = editForm.value.label
      node.type = editForm.value.type
      ElMessage.success('节点已更新')
    }
  }

  hasUnsavedChanges.value = true
  editDialogVisible.value = false
}

/**
 * 确认知识结构
 */
const handleConfirm = async () => {
  if (!treeData.value || treeData.value.length === 0) {
    ElMessage.warning('请先创建知识结构')
    return
  }

  confirming.value = true
  try {
    const saveResult = await courseStore.updateKnowledgeTree(treeData.value)
    if (!saveResult?.success) {
      ElMessage.error('保存知识点树失败')
      return
    }

    const confirmResult = await courseStore.confirmKnowledgeTree()
    if (confirmResult?.success) {
      ElMessage.success('知识点结构已确认')
      hasUnsavedChanges.value = false
      setTimeout(() => {
        router.push(`/teacher/course/${route.params.id}/script`)
      }, 500)
    } else {
      ElMessage.error(confirmResult?.message || '确认失败')
    }
  } finally {
    confirming.value = false
  }
}

/**
 * 返回工作台
 */
const goBack = () => {
  if (hasUnsavedChanges.value) {
    ElMessageBox.confirm('有未保存的更改，确定要离开吗？', '提示', {
      confirmButtonText: '确定离开',
      cancelButtonText: '继续编辑',
      type: 'warning'
    }).then(() => {
      router.push('/teacher/workspace')
    }).catch(() => {})
  } else {
    router.push('/teacher/workspace')
  }
}

defineExpose({
  nodeTypeConfig
})
</script>

<style scoped>
.knowledge-edit-page {
  width: 100%;
  position: relative;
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
  display: flex;
  align-items: center;
  gap: 4px;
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

.toolbar-left,
.toolbar-right {
  display: flex;
  gap: 12px;
}

.tips-bar {
  margin-bottom: 16px;
}

.mindmap-container {
  min-height: 500px;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-radius: 12px;
  padding: 24px;
  overflow-x: auto;
}

.empty-tree {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

.mindmap-chart {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: fit-content;
}

/* 右键菜单 */
.context-menu {
  position: fixed;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  padding: 8px 0;
  min-width: 160px;
  z-index: 9999;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  cursor: pointer;
  transition: background 0.2s;
  font-size: 14px;
  color: #303133;
}

.menu-item:hover {
  background: #f5f7fa;
}

.menu-item.danger {
  color: #EF4444;
}

.menu-item.danger:hover {
  background: #FEF2F2;
}

.menu-divider {
  height: 1px;
  background: #e4e7ed;
  margin: 4px 0;
}

/* 文件管理面板 */
.header-actions {
  margin-left: auto;
}

</style>
