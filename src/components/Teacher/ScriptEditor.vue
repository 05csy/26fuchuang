<template>
  <div class="script-editor-container">
    <div class="editor-header">
      <div class="header-left">
        <h3>课程脚本编辑器</h3>
        <el-tag type="info" size="small">Markdown 格式</el-tag>
      </div>
      <div class="header-right">
        <el-button @click="handlePreview" :icon="View">预览</el-button>
        <el-button @click="handleReset" :icon="RefreshLeft">重置</el-button>
        <el-button type="primary" @click="handleSave" :icon="Check">保存并确认</el-button>
      </div>
    </div>

    <div class="editor-content">
      <div class="editor-toolbar">
        <el-button-group>
          <el-tooltip content="加粗">
            <el-button @click="insertFormat('**', '**')" :icon="Bold" />
          </el-tooltip>
          <el-tooltip content="斜体">
            <el-button @click="insertFormat('*', '*')" :icon="Italic" />
          </el-tooltip>
          <el-tooltip content="标题">
            <el-button @click="insertFormat('## ', '')" :icon="Header" />
          </el-tooltip>
          <el-tooltip content="代码块">
            <el-button @click="insertFormat('```\n', '\n```')" :icon="Code" />
          </el-tooltip>
          <el-tooltip content="引用">
            <el-button @click="insertFormat('> ', '')" :icon="ChatLineSquare" />
          </el-tooltip>
          <el-tooltip content="列表">
            <el-button @click="insertFormat('- ', '')" :icon="List" />
          </el-tooltip>
        </el-button-group>
      </div>

      <div class="editor-body" :class="{ 'show-preview': showPreview }">
        <div class="markdown-editor">
          <el-input
            ref="textareaRef"
            v-model="localScript"
            type="textarea"
            :rows="25"
            placeholder="请输入课程脚本内容，支持 Markdown 格式..."
            @select="handleTextSelect"
          />
        </div>

        <div v-show="showPreview" class="markdown-preview">
          <div class="preview-content" v-html="renderedMarkdown"></div>
        </div>
      </div>
    </div>

    <!-- 脚本变更高亮提示 -->
    <div v-if="highlightChanges" class="changes-hint">
      <el-alert
        type="success"
        :closable="false"
        show-icon
      >
        <template #default>
          AI 已为您调整脚本内容，变更部分已用
          <span class="highlight-sample">绿色背景</span>
          标记。您可以继续编辑或直接保存。
        </template>
      </el-alert>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import {
  View,
  RefreshLeft,
  Check,
  Edit as Bold,
  Brush as Italic,
  Tickets as Header,
  Cpu as Code,
  ChatLineSquare,
  List
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const props = defineProps({
  script: {
    type: String,
    default: ''
  },
  loading: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['save', 'change'])

const localScript = ref(props.script)
const showPreview = ref(false)
const highlightChanges = ref(false)
const textareaRef = ref(null)

// 简单的 Markdown 渲染（实际项目建议使用 markdown-it 或 marked）
const renderedMarkdown = computed(() => {
  if (!localScript.value) return '<p class="empty">暂无内容</p>'

  let html = localScript.value

  // 转义 HTML
  html = html.replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

  // 标题
  html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>')
  html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>')
  html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>')

  // 加粗和斜体
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
  html = html.replace(/\*(.*?)\*/g, '<em>$1</em>')

  // 代码块
  html = html.replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>')

  // 行内代码
  html = html.replace(/`(.*?)`/g, '<code class="inline-code">$1</code>')

  // 引用
  html = html.replace(/^> (.*$)/gim, '<blockquote>$1</blockquote>')

  // 列表
  html = html.replace(/^\- (.*$)/gim, '<li>$1</li>')
  html = html.replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>')

  // 分段
  html = html.replace(/\n\n/g, '</p><p>')
  html = '<p>' + html + '</p>'

  // 清理空段落
  html = html.replace(/<p><\/p>/g, '')
  html = html.replace(/<p>(<h[1-6]>)/g, '$1')
  html = html.replace(/(<\/h[1-6]>)<\/p>/g, '$1')
  html = html.replace(/<p>(<pre>)/g, '$1')
  html = html.replace(/(<\/pre>)<\/p>/g, '$1')
  html = html.replace(/<p>(<ul>)/g, '$1')
  html = html.replace(/(<\/ul>)<\/p>/g, '$1')
  html = html.replace(/<p>(<blockquote>)/g, '$1')
  html = html.replace(/(<\/blockquote>)<\/p>/g, '$1')

  return html
})

// 监听外部 script 变化
watch(() => props.script, (newVal) => {
  if (newVal !== localScript.value) {
    localScript.value = newVal
  }
})

// 监听本地编辑
watch(localScript, (newVal) => {
  emit('change', newVal)
})

// 插入格式
const insertFormat = (before, after) => {
  const textarea = textareaRef.value?.textarea
  if (!textarea) return

  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const selectedText = localScript.value.substring(start, end)
  const newText = before + selectedText + after

  localScript.value =
    localScript.value.substring(0, start) +
    newText +
    localScript.value.substring(end)

  nextTick(() => {
    textarea.focus()
    textarea.setSelectionRange(
      start + before.length,
      start + before.length + selectedText.length
    )
  })
}

// 处理文本选择
const handleTextSelect = () => {
  // 可以在这里实现选中文本的高亮或其他功能
}

// 预览切换
const handlePreview = () => {
  showPreview.value = !showPreview.value
}

// 重置
const handleReset = () => {
  localScript.value = props.script
  highlightChanges.value = false
  ElMessage.info('已重置为原始脚本')
}

// 保存
const handleSave = () => {
  if (!localScript.value.trim()) {
    ElMessage.warning('脚本内容不能为空')
    return
  }
  emit('save', localScript.value)
}

// 高亮变更（由外部调用）
const highlightScriptChanges = (newScript) => {
  localScript.value = newScript
  highlightChanges.value = true

  // 3秒后自动隐藏提示
  setTimeout(() => {
    highlightChanges.value = false
  }, 5000)
}

// 清除高亮提示
const clearHighlight = () => {
  highlightChanges.value = false
}

// 暴露方法
defineExpose({
  highlightScriptChanges,
  clearHighlight
})
</script>

<style scoped>
.script-editor-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #FFFFFF;
  border-radius: 8px;
  position: relative;
}

.editor-header {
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

.header-right {
  display: flex;
  gap: 8px;
}

.editor-toolbar {
  padding: 12px 20px;
  background-color: #FAFBFC;
  border-bottom: 1px solid #E4E7ED;
}

.editor-body {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.editor-body.show-preview .markdown-editor {
  width: 50%;
}

.markdown-editor {
  flex: 1;
  border-right: 1px solid #E4E7ED;
}

.markdown-editor :deep(.el-textarea__inner) {
  border: none;
  border-radius: 0;
  font-family: 'Courier New', 'Monaco', monospace;
  font-size: 14px;
  line-height: 1.6;
  resize: none;
}

.markdown-preview {
  width: 50%;
  padding: 20px;
  overflow-y: auto;
  background-color: #FAFBFC;
}

.preview-content {
  color: #303133;
  line-height: 1.8;
}

.preview-content :deep(h1),
.preview-content :deep(h2),
.preview-content :deep(h3) {
  color: #1A5EB2;
  margin-top: 24px;
  margin-bottom: 12px;
}

.preview-content :deep(h1) {
  font-size: 28px;
  border-bottom: 2px solid #E4E7ED;
  padding-bottom: 8px;
}

.preview-content :deep(h2) {
  font-size: 22px;
  border-bottom: 1px solid #E4E7ED;
  padding-bottom: 6px;
}

.preview-content :deep(h3) {
  font-size: 18px;
}

.preview-content :deep(p) {
  margin-bottom: 12px;
}

.preview-content :deep(.empty) {
  color: #909399;
  text-align: center;
  padding: 40px 0;
}

.preview-content :deep(strong) {
  color: #1A5EB2;
  font-weight: 600;
}

.preview-content :deep(em) {
  color: #606266;
}

.preview-content :deep(code) {
  background-color: #F0F7FF;
  color: #1A5EB2;
  padding: 2px 6px;
  border-radius: 4px;
  font-family: 'Courier New', monospace;
}

.preview-content :deep(.inline-code) {
  background-color: #F0F7FF;
  color: #1A5EB2;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 13px;
}

.preview-content :deep(pre) {
  background-color: #F5F7FA;
  border: 1px solid #E4E7ED;
  border-radius: 6px;
  padding: 16px;
  margin: 16px 0;
  overflow-x: auto;
}

.preview-content :deep(pre code) {
  background-color: transparent;
  padding: 0;
}

.preview-content :deep(blockquote) {
  border-left: 4px solid #1A5EB2;
  padding-left: 16px;
  margin: 16px 0;
  color: #606266;
  background-color: #F0F7FF;
  padding: 12px 16px;
  border-radius: 0 6px 6px 0;
}

.preview-content :deep(ul) {
  margin: 12px 0;
  padding-left: 24px;
}

.preview-content :deep(li) {
  margin: 6px 0;
}

.changes-hint {
  padding: 12px 20px;
  border-top: 1px solid #E4E7ED;
  background-color: #FAFBFC;
}

.highlight-sample {
  display: inline-block;
  padding: 2px 8px;
  background-color: #E8F7E8;
  border-radius: 4px;
  color: #67C23A;
  font-weight: 600;
}

/* 自定义滚动条 */
.markdown-preview::-webkit-scrollbar {
  width: 6px;
}

.markdown-preview::-webkit-scrollbar-thumb {
  background-color: #DCDFE6;
  border-radius: 3px;
}

.markdown-preview::-webkit-scrollbar-thumb:hover {
  background-color: #C0C4CC;
}
</style>
