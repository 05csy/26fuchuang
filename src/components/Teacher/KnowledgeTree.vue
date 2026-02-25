<template>
  <div class="knowledge-tree-container">
    <div class="tree-header">
      <div class="header-left">
        <h3>知识结构</h3>
        <el-tag type="info" size="small">可编辑</el-tag>
      </div>
      <div class="header-actions">
        <el-button size="small" :icon="Plus" @click="handleAddRoot">
          添加根节点
        </el-button>
        <el-button size="small" :icon="RefreshLeft" @click="handleReset">
          重置
        </el-button>
      </div>
    </div>

    <div class="tree-content" v-loading="loading">
      <div v-if="treeData && treeData.length > 0" class="mind-map">
        <KnowledgeNode
          v-for="(node, index) in treeData"
          :key="node.id"
          :node="node"
          :level="0"
          @update="handleUpdateNode"
          @delete="handleDeleteNode"
          @add-child="handleAddChild"
        />
      </div>

      <el-empty v-else description="暂无知识点，请点击上方按钮添加或上传课件自动生成" />
    </div>

    <div class="tree-footer">
      <el-alert
        type="info"
        :closable="false"
        show-icon
      >
        <template #default>
          点击节点可编辑内容，拖拽可调整位置。完成后点击下方按钮进入下一步。
        </template>
      </el-alert>
      <div class="footer-actions">
        <el-button @click="handleBack" :icon="ArrowLeft">返回</el-button>
        <el-button type="primary" @click="handleConfirm" :loading="saving">
          确认，进入下一步
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus, RefreshLeft, ArrowLeft } from '@element-plus/icons-vue'
import KnowledgeNode from './KnowledgeNode.vue'

const props = defineProps({
  treeData: {
    type: Array,
    default: () => []
  },
  loading: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['confirm', 'update', 'back'])

const saving = ref(false)
const originalTree = ref([])

// 监听原始数据变化
watch(() => props.treeData, (newVal) => {
  if (newVal) {
    originalTree.value = JSON.parse(JSON.stringify(newVal))
  }
}, { immediate: true, deep: true })

// 生成唯一ID
const generateId = () => {
  return 'node_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)
}

// 添加根节点
const handleAddRoot = () => {
  const newNode = {
    id: generateId(),
    label: '新章节',
    type: 'chapter',
    icon: 'FolderOpened',
    children: []
  }
  const newData = [...props.treeData, newNode]
  emit('update', newData)
}

// 更新节点
const handleUpdateNode = (nodeId, newData) => {
  const updateNode = (nodes) => {
    for (let i = 0; i < nodes.length; i++) {
      if (nodes[i].id === nodeId) {
        nodes[i] = { ...nodes[i], ...newData }
        return true
      }
      if (nodes[i].children && nodes[i].children.length > 0) {
        if (updateNode(nodes[i].children)) {
          return true
        }
      }
    }
    return false
  }

  const newTree = JSON.parse(JSON.stringify(props.treeData))
  updateNode(newTree)
  emit('update', newTree)
}

// 删除节点
const handleDeleteNode = (nodeId) => {
  const deleteNode = (nodes) => {
    for (let i = 0; i < nodes.length; i++) {
      if (nodes[i].id === nodeId) {
        nodes.splice(i, 1)
        return true
      }
      if (nodes[i].children && nodes[i].children.length > 0) {
        if (deleteNode(nodes[i].children)) {
          return true
        }
      }
    }
    return false
  }

  const newTree = JSON.parse(JSON.stringify(props.treeData))
  deleteNode(newTree)
  emit('update', newTree)
}

// 添加子节点
const handleAddChild = (parentId) => {
  const addChild = (nodes) => {
    for (let node of nodes) {
      if (node.id === parentId) {
        if (!node.children) {
          node.children = []
        }
        const newNode = {
          id: generateId(),
          label: '新知识点',
          type: 'knowledge',
          icon: 'Document',
          children: []
        }
        node.children.push(newNode)
        return true
      }
      if (node.children && node.children.length > 0) {
        if (addChild(node.children)) {
          return true
        }
      }
    }
    return false
  }

  const newTree = JSON.parse(JSON.stringify(props.treeData))
  addChild(newTree)
  emit('update', newTree)
}

// 重置
const handleReset = () => {
  emit('update', JSON.parse(JSON.stringify(originalTree.value)))
  ElMessage.info('已重置为原始数据')
}

// 返回
const handleBack = () => {
  emit('back')
}

// 确认
const handleConfirm = () => {
  if (props.treeData.length === 0) {
    ElMessage.warning('请先添加知识结构')
    return
  }
  saving.value = true
  setTimeout(() => {
    saving.value = false
    emit('confirm')
  }, 500)
}
</script>

<style scoped>
.knowledge-tree-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #FFFFFF;
  border-radius: 8px;
}

.tree-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #E4E7ED;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-left h3 {
  margin: 0;
  color: #1A5EB2;
  font-size: 18px;
  font-weight: 600;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.tree-content {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
  background: linear-gradient(135deg, #F5F7FA 0%, #E8F4FF 100%);
}

.mind-map {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.tree-footer {
  padding: 16px 20px;
  border-top: 1px solid #E4E7ED;
  background-color: #FAFBFC;
}

.footer-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 16px;
}

/* 自定义滚动条 */
.tree-content::-webkit-scrollbar {
  width: 8px;
}

.tree-content::-webkit-scrollbar-thumb {
  background-color: #DCDFE6;
  border-radius: 4px;
}

.tree-content::-webkit-scrollbar-thumb:hover {
  background-color: #C0C4CC;
}
</style>
