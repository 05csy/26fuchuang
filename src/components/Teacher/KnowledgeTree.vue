<template>
  <div class="knowledge-tree-container">
    <div class="tree-header">
      <h3>知识点结构图</h3>
      <el-tag type="info" size="small">XMind 风格</el-tag>
    </div>

    <div class="tree-content" v-loading="loading">
      <el-tree
        v-if="treeData && treeData.length > 0"
        :data="treeData"
        :props="treeProps"
        node-key="id"
        :default-expand-all="true"
        :expand-on-click-node="false"
        class="custom-tree"
      >
        <template #default="{ node, data }">
          <div class="tree-node" :class="`node-${data.type}`">
            <el-icon class="node-icon">
              <component :is="getIconComponent(data.icon)" />
            </el-icon>
            <span class="node-label">{{ data.label }}</span>
            <el-tag
              v-if="data.type"
              :type="getNodeType(data.type)"
              size="small"
              class="node-type-tag"
            >
              {{ getNodeTypeText(data.type) }}
            </el-tag>
          </div>
        </template>
      </el-tree>

      <el-empty v-else description="暂无知识点数据" />
    </div>

    <div class="tree-footer">
      <el-alert
        type="info"
        :closable="false"
        show-icon
      >
        <template #default>
          请检查以上知识点是否完整？如有缺失或需要调整，请告诉我。
          您也可以点击【确定】按钮进入下一步。
        </template>
      </el-alert>
      <div class="footer-actions">
        <el-button type="primary" @click="handleConfirm" :loading="loading">
          确定，进入下一步
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import {
  FolderOpened,
  Document,
  CircleCheck,
  Star
} from '@element-plus/icons-vue'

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

const emit = defineEmits(['confirm'])

const treeProps = {
  children: 'children',
  label: 'label'
}

// 图标组件映射
const iconMap = {
  FolderOpened,
  Document,
  CircleCheck,
  Star
}

const getIconComponent = (iconName) => {
  return iconMap[iconName] || Document
}

// 节点类型对应的标签样式
const getNodeType = (type) => {
  const typeMap = {
    chapter: 'primary',
    knowledge: 'success',
    point: 'info',
    example: 'warning'
  }
  return typeMap[type] || 'info'
}

// 节点类型对应的文本
const getNodeTypeText = (type) => {
  const typeMap = {
    chapter: '章节',
    knowledge: '知识点',
    point: '关键点',
    example: '示例'
  }
  return typeMap[type] || ''
}

const handleConfirm = () => {
  emit('confirm')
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

.tree-header h3 {
  margin: 0;
  color: #1A5EB2;
  font-size: 18px;
  font-weight: 600;
}

.tree-content {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}

.custom-tree {
  background: transparent;
}

:deep(.el-tree-node__content) {
  height: 40px;
  padding-left: 10px !important;
}

:deep(.el-tree-node__content:hover) {
  background-color: #F0F7FF;
}

:deep(.el-tree-node__expand-icon) {
  color: #1A5EB2;
}

.tree-node {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: 6px;
  transition: all 0.2s;
  flex: 1;
}

.tree-node:hover {
  background-color: #F0F7FF;
}

.node-icon {
  font-size: 18px;
  flex-shrink: 0;
}

.node-chapter .node-icon {
  color: #1A5EB2;
}

.node-knowledge .node-icon {
  color: #67C23A;
}

.node-point .node-icon {
  color: #909399;
}

.node-example .node-icon {
  color: #E6A23C;
}

.node-label {
  flex: 1;
  font-size: 14px;
  color: #303133;
}

.node-chapter .node-label {
  font-weight: 600;
  font-size: 15px;
}

.node-type-tag {
  flex-shrink: 0;
  font-size: 12px;
}

.tree-footer {
  padding: 16px 20px;
  border-top: 1px solid #E4E7ED;
  background-color: #FAFBFC;
}

.footer-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

/* 自定义滚动条 */
.tree-content::-webkit-scrollbar {
  width: 6px;
}

.tree-content::-webkit-scrollbar-thumb {
  background-color: #DCDFE6;
  border-radius: 3px;
}

.tree-content::-webkit-scrollbar-thumb:hover {
  background-color: #C0C4CC;
}
</style>
