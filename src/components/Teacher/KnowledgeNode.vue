<template>
  <div class="knowledge-node" :class="`level-${level}`">
    <!-- 节点内容 -->
    <div
      class="node-content-wrapper"
      :class="{ 'is-editing': isEditing }"
    >
      <div class="node-content" :class="`node-${node.type}`">
        <el-icon class="node-icon">
          <component :is="iconMap[node.icon] || Document" />
        </el-icon>

        <template v-if="!isEditing">
          <span class="node-label" @dblclick="startEdit">{{ node.label }}</span>
          <el-tag
            :type="getNodeTypeColor(node.type)"
            size="small"
            class="node-type-tag"
            @click.stop="cycleNodeType"
          >
            {{ getNodeTypeText(node.type) }}
          </el-tag>
        </template>

        <template v-else>
          <el-input
            v-model="editLabel"
            size="small"
            @blur="saveEdit"
            @keyup.enter="saveEdit"
            @keyup.esc="cancelEdit"
            ref="inputRef"
            class="edit-input"
          />
        </template>

        <!-- 节点操作按钮 -->
        <div v-if="!isEditing" class="node-actions" @click.stop>
          <el-dropdown @command="handleCommand" trigger="click" size="small">
            <el-button :icon="MoreFilled" circle size="small" />
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="edit" :icon="Edit">
                  编辑名称
                </el-dropdown-item>
                <el-dropdown-item command="changeType">
                  更改类型
                </el-dropdown-item>
                <el-dropdown-item command="addChild" :icon="Plus">
                  添加子节点
                </el-dropdown-item>
                <el-dropdown-item command="delete" :icon="Delete" divided>
                  删除节点
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
    </div>

    <!-- 子节点 -->
    <div v-if="node.children && node.children.length > 0" class="node-children">
      <KnowledgeNode
        v-for="child in node.children"
        :key="child.id"
        :node="child"
        :level="level + 1"
        @update="handleUpdate"
        @delete="handleDelete"
        @add-child="handleAddChild"
      />
    </div>

    <!-- 类型选择对话框 -->
    <NodeTypeSelector
      v-model="showTypeSelector"
      :current-type="node.type"
      @confirm="handleTypeSelected"
    />
  </div>
</template>

<script setup>
import { ref, nextTick } from 'vue'
import {
  FolderOpened,
  Document,
  CircleCheck,
  Star,
  MoreFilled,
  Edit,
  Plus,
  Delete
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import NodeTypeSelector from './NodeTypeSelector.vue'

const props = defineProps({
  node: {
    type: Object,
    required: true
  },
  level: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['update', 'delete', 'add-child'])

const isEditing = ref(false)
const editLabel = ref('')
const inputRef = ref(null)
const showTypeSelector = ref(false)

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

// 节点类型对应的标签颜色
const getNodeTypeColor = (type) => {
  const colorMap = {
    chapter: '',
    knowledge: 'success',
    point: 'info',
    example: 'warning'
  }
  return colorMap[type] || ''
}

// 节点类型对应的文本
const getNodeTypeText = (type) => {
  const textMap = {
    chapter: '章节',
    knowledge: '知识点',
    point: '关键点',
    example: '示例'
  }
  return textMap[type] || type
}

// 开始编辑
const startEdit = () => {
  isEditing.value = true
  editLabel.value = props.node.label
  nextTick(() => {
    inputRef.value?.focus()
    inputRef.value?.select()
  })
}

// 保存编辑
const saveEdit = () => {
  if (!editLabel.value.trim()) {
    ElMessage.warning('节点名称不能为空')
    return
  }
  emit('update', props.node.id, { label: editLabel.value.trim() })
  isEditing.value = false
}

// 取消编辑
const cancelEdit = () => {
  isEditing.value = false
}

// 处理下拉命令
const handleCommand = (command) => {
  switch (command) {
    case 'edit':
      startEdit()
      break
    case 'addChild':
      emit('add-child', props.node.id)
      break
    case 'changeType':
      handleChangeType()
      break
    case 'delete':
      handleDeleteNode()
      break
  }
}

// 更改节点类型
const handleChangeType = () => {
  showTypeSelector.value = true
}

// 处理类型选择
const handleTypeSelected = (type) => {
  const iconMap = {
    chapter: 'FolderOpened',
    knowledge: 'Document',
    point: 'CircleCheck',
    example: 'Star'
  }

  emit('update', props.node.id, {
    type: type,
    icon: iconMap[type]
  })

  ElMessage.success(`已切换为${getNodeTypeText(type)}`)
}

// 删除节点
const handleDeleteNode = () => {
  ElMessageBox.confirm(
    `确定要删除节点"${props.node.label}"吗？${props.node.children && props.node.children.length > 0 ? '删除后其所有子节点也会被删除。' : ''}`,
    '删除确认',
    {
      confirmButtonText: '确定删除',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    emit('delete', props.node.id)
  }).catch(() => {})
}

// 更新事件转发
const handleUpdate = (nodeId, newData) => {
  emit('update', nodeId, newData)
}

// 删除事件转发
const handleDelete = (nodeId) => {
  emit('delete', nodeId)
}

// 添加子节点事件转发
const handleAddChild = (parentId) => {
  emit('add-child', parentId)
}
</script>

<style scoped>
.knowledge-node {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.node-content-wrapper {
  transition: all 0.3s;
}

.node-content-wrapper.is-editing {
  transform: scale(1.02);
}

.node-content {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  background: #ffffff;
  border: 2px solid #E4E7ED;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s;
  min-height: 50px;
  position: relative;
}

.node-content:hover {
  border-color: #1A5EB2;
  box-shadow: 0 4px 12px rgba(26, 94, 178, 0.15);
}

/* 不同层级的节点样式 */
.level-0 > .knowledge-node > .node-content-wrapper > .node-content {
  background: linear-gradient(135deg, #E8F4FF 0%, #F0F7FF 100%);
  border-color: #1A5EB2;
  border-width: 2px;
}

.level-1 .node-content {
  background: linear-gradient(135deg, #F0F9FF 0%, #F5FAFF 100%);
  border-color: #67C23A;
}

.level-2 .node-content {
  background: #ffffff;
  border-color: #909399;
}

.level-3 .node-content,
.level-4 .node-content {
  background: #FAFBFC;
  border-color: #DCDFE6;
  border-width: 1px;
  padding: 10px 14px;
}

/* 不同节点类型的图标颜色 */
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

.node-icon {
  font-size: 20px;
  flex-shrink: 0;
}

.node-label {
  flex: 1;
  font-size: 15px;
  color: #303133;
  font-weight: 500;
  cursor: text;
  user-select: none;
}

.level-0 .node-label {
  font-size: 16px;
  font-weight: 600;
  color: #1A5EB2;
}

.node-label:hover {
  background-color: rgba(26, 94, 178, 0.05);
  border-radius: 4px;
  padding: 2px 4px;
  margin: -2px -4px;
}

.node-type-tag {
  flex-shrink: 0;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.node-type-tag:hover {
  transform: scale(1.1);
}

.node-actions {
  flex-shrink: 0;
  opacity: 0;
  transition: opacity 0.2s;
}

.node-content:hover .node-actions {
  opacity: 1;
}

.node-children {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-left: 24px;
  margin-left: 10px;
  border-left: 2px dashed #E4E7ED;
  position: relative;
}

/* 连接线 */
.node-children::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 2px;
  background: linear-gradient(to bottom, #E4E7ED 0%, transparent 100%);
}

/* 编辑器样式 */
.edit-input {
  flex: 1;
}

.edit-input :deep(.el-input__wrapper) {
  border: 2px solid #1A5EB2;
  box-shadow: 0 0 0 1px #1A5EB2;
}

.edit-input :deep(.el-input__inner) {
  font-size: 15px;
  font-weight: 500;
}

/* 类型选择对话框样式 */
:deep(.type-selector-dialog) {
  width: 400px;
}

:deep(.type-selector-dialog .el-message-box__message) {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.type-option {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border: 2px solid #E4E7ED;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.type-option:hover {
  border-color: #1A5EB2;
  background: #F0F7FF;
}

.type-option.selected {
  border-color: #1A5EB2;
  background: #E8F4FF;
}

.type-option-icon {
  font-size: 24px;
}

.type-option-chapter .type-option-icon {
  color: #1A5EB2;
}

.type-option-knowledge .type-option-icon {
  color: #67C23A;
}

.type-option-point .type-option-icon {
  color: #909399;
}

.type-option-example .type-option-icon {
  color: #E6A23C;
}

.type-option-label {
  font-size: 15px;
  font-weight: 500;
  color: #303133;
}
</style>
