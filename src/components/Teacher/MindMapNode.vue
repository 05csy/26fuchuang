<template>
  <div class="mindmap-node-wrapper">
    <!-- 节点行 -->
    <div
      class="node-row"
      :class="{ 'is-root': isRoot }"
      @click="handleClick"
      @dblclick="handleDoubleClick"
      @contextmenu="handleContextMenu"
    >
      <!-- 展开/收起按钮 -->
      <div
        v-if="hasChildren"
        class="expand-btn"
        :style="{ backgroundColor: config[node.type]?.color }"
        @click.stop="toggleExpand"
      >
        <span>{{ node.expanded ? '−' : '+' }}</span>
      </div>
      <div v-else class="expand-placeholder"></div>

      <!-- 节点内容 -->
      <div
        class="node-content"
        :style="{
          borderColor: config[node.type]?.borderColor,
          backgroundColor: config[node.type]?.bgColor
        }"
      >
        <!-- 连接线（非根节点） -->
        <div v-if="!isRoot" class="connector-line"></div>

        <!-- 节点标签 -->
        <div class="node-label" :style="{ color: config[node.type]?.color, fontSize: config[node.type]?.fontSize }">
          {{ node.label }}
        </div>

        <!-- 节点类型标签 -->
        <el-tag
          :style="{
            color: config[node.type]?.color,
            backgroundColor: config[node.type]?.bgColor,
            borderColor: config[node.type]?.borderColor
          }"
          size="small"
          effect="plain"
          class="node-type-tag"
        >
          {{ config[node.type]?.label }}
        </el-tag>

        <!-- 操作按钮（悬停显示） -->
        <div class="node-actions">
          <el-tooltip content="添加子节点" placement="top">
            <el-button
              :icon="Plus"
              circle
              size="small"
              class="action-btn add-btn"
              @click.stop="addChild"
            />
          </el-tooltip>
          <el-tooltip content="编辑" placement="top">
            <el-button
              :icon="Edit"
              circle
              size="small"
              class="action-btn edit-btn"
              @click.stop="editNode"
            />
          </el-tooltip>
          <el-tooltip content="删除" placement="top">
            <el-button
              :icon="Delete"
              circle
              size="small"
              class="action-btn delete-btn"
              @click.stop="deleteNode"
            />
          </el-tooltip>
        </div>
      </div>
    </div>

    <!-- 子节点容器 -->
    <div v-show="node.expanded && hasChildren" class="children-container">
      <div class="children-branch">
        <MindMapNode
          v-for="(child, index) in node.children"
          :key="child.id"
          :node="child"
          :is-root="false"
          :is-last="index === node.children.length - 1"
          @toggle="$emit('toggle', $event)"
          @edit="$emit('edit', $event)"
          @add-child="$emit('add-child', $event)"
          @delete="$emit('delete', $event)"
          @context-menu="$emit('context-menu', $event, $event)"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, inject } from 'vue'
import { Plus, Edit, Delete } from '@element-plus/icons-vue'

const props = defineProps({
  node: {
    type: Object,
    required: true
  },
  isRoot: {
    type: Boolean,
    default: false
  },
  isLast: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['toggle', 'edit', 'add-child', 'delete', 'context-menu'])

// 从父组件注入节点类型配置
const config = inject('nodeTypeConfig', {
  chapter: { label: '章节', color: '#5B8DEF', bgColor: '#F0F5FF', borderColor: '#B4D4FF', fontSize: '17px' },
  knowledge: { label: '知识点', color: '#52C41A', bgColor: '#F6FFED', borderColor: '#B7EB8F', fontSize: '15px' },
  point: { label: '要点', color: '#FA8C16', bgColor: '#FFF7E6', borderColor: '#FFD591', fontSize: '14px' },
  example: { label: '示例', color: '#722ED1', bgColor: '#F9F0FF', borderColor: '#D3ADF7', fontSize: '13px' }
})

// 是否有子节点
const hasChildren = computed(() => {
  return props.node.children && props.node.children.length > 0
})

// 切换展开/收起
const toggleExpand = () => {
  emit('toggle', props.node.id)
}

// 单击 - 编辑
const handleClick = () => {
  emit('edit', props.node.id)
}

// 双击 - 添加子节点
const handleDoubleClick = () => {
  emit('add-child', props.node.id)
}

// 右键菜单
const handleContextMenu = (event) => {
  emit('context-menu', event, props.node.id)
}

// 添加子节点
const addChild = () => {
  emit('add-child', props.node.id)
}

// 编辑节点
const editNode = () => {
  emit('edit', props.node.id)
}

// 删除节点
const deleteNode = () => {
  emit('delete', props.node.id)
}
</script>

<style scoped>
.mindmap-node-wrapper {
  position: relative;
  margin-left: 0;
}

.node-row {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
  cursor: pointer;
}

.node-row.is-root {
  margin-left: 0;
}

.expand-btn {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  flex-shrink: 0;
  margin-right: 12px;
  transition: transform 0.2s, box-shadow 0.2s;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.expand-btn:hover {
  transform: scale(1.1);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.expand-placeholder {
  width: 24px;
  height: 24px;
  margin-right: 12px;
  flex-shrink: 0;
}

.node-content {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  border-radius: 8px;
  border-left: 3px solid;
  box-shadow: none;
  transition: all 0.2s;
  position: relative;
  min-width: 200px;
}

.node-content:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.connector-line {
  position: absolute;
  left: -20px;
  top: 50%;
  width: 20px;
  height: 2px;
  background: #CBD5E1;
}

.node-label {
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 400px;
}

.node-type-tag {
  flex-shrink: 0;
  font-size: 11px;
  border-radius: 4px;
  font-weight: 500;
}

.node-actions {
  display: flex;
  gap: 6px;
  opacity: 0;
  transition: opacity 0.2s;
  margin-left: auto;
}

.node-row:hover .node-actions {
  opacity: 1;
}

.action-btn {
  width: 26px;
  height: 26px;
  padding: 0;
  border: 1px solid;
  background: #fff;
}

.action-btn:hover {
  transform: scale(1.15);
}

.add-btn {
  color: #22C55E;
  border-color: #22C55E;
}

.add-btn:hover {
  background: #22C55E;
  color: #fff;
}

.edit-btn {
  color: #1A5EB2;
  border-color: #1A5EB2;
}

.edit-btn:hover {
  background: #1A5EB2;
  color: #fff;
}

.delete-btn {
  color: #EF4444;
  border-color: #EF4444;
}

.delete-btn:hover {
  background: #EF4444;
  color: #fff;
}

/* 子节点容器 */
.children-container {
  margin-left: 36px;
  padding-left: 12px;
  border-left: 2px solid #E2E8F0;
}

.children-branch {
  display: flex;
  flex-direction: column;
}
</style>
