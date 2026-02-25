<template>
  <div class="wang-editor-container">
    <div class="editor-header">
      <div class="header-left">
        <h3>课程脚本编辑器</h3>
        <el-tag type="info" size="small">富文本</el-tag>
      </div>
      <div class="header-right">
        <el-button v-if="markdownContent" @click="loadMarkdownContent" :icon="DocumentCopy" size="small" type="info">加载脚本内容</el-button>
        <el-button @click="handlePreview" :icon="View" size="small">预览</el-button>
        <el-button @click="handleReset" :icon="RefreshLeft" size="small">重置</el-button>
        <el-button type="primary" @click="handleSave" :icon="Check" size="small">保存</el-button>
      </div>
    </div>

    <div class="editor-body" :class="{ 'show-preview': showPreview }">
      <div class="editor-content">
        <Toolbar
          class="editor-toolbar"
          :editor="editorRef"
          :defaultConfig="toolbarConfig"
          mode="default"
        />
        <Editor
          class="editor-textarea"
          :style="{ height: editorHeight }"
          :defaultConfig="editorConfig"
          mode="default"
          @onCreated="handleCreated"
          @onChange="handleChange"
        />
      </div>

      <div v-show="showPreview" class="preview-pane">
        <div class="preview-content" v-html="localContent"></div>
      </div>
    </div>

    <!-- 状态栏 -->
    <div class="editor-statusbar">
      <span class="status-item">
        <el-icon><Document /></el-icon>
        {{ wordCount }} 字
      </span>
      <span class="status-item">
        <el-icon><Clock /></el-icon>
        {{ lastSaved }}
      </span>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, computed, onBeforeUnmount, shallowRef } from 'vue'
import { ElMessage } from 'element-plus'
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
import { useUserStore } from '@/stores/user'
import '@wangeditor/editor/dist/css/style.css'

const props = defineProps({
  content: {
    type: String,
    default: ''
  },
  loading: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['save', 'change'])

const editorRef = shallowRef()
const localContent = ref('<p><br></p>') // 默认空内容
const showPreview = ref(false)
const lastSaved = ref('未保存')
const markdownContent = ref(props.content || '') // 存储原始markdown内容

const editorHeight = '500px'

// 工具栏配置 - 使用wangEditor v5正确的菜单键

// 工具栏配置 - 使用wangEditor v5正确的菜单键
const toolbarConfig = {
  toolbarKeys: [
    'headerSelect',
    'fontSize',
    'fontFamily',
    'lineHeight',
    '|',
    'bold',
    'italic',
    'underline',
    'through',
    '|',
    'color',
    'bgColor',
    '|',
    'bulletedList',
    'numberedList',
    'todo',
    '|',
    'justifyLeft',
    'justifyCenter',
    'justifyRight',
    'justifyJustify',
    '|',
    'blockquote',
    'codeBlock',
    '|',
    'insertLink',
    'uploadImage',
    'insertTable',
    '|',
    'undo',
    'redo',
    'fullScreen'
  ]
}

// 编辑器配置
const editorConfig = {
  placeholder: '请输入课程脚本内容...',
  MENU_CONF: {
    uploadImage: {
      fieldName: 'file',
      server: '/api/upload',
      base64Limit: 5 * 1024 // 5kb
    }
  }
}

// 字数统计
const wordCount = computed(() => {
  if (!localContent.value) return 0
  const text = localContent.value.replace(/<[^>]*>/g, '')
  return text.length
})

// 创建编辑器
const handleCreated = (editor) => {
  editorRef.value = editor
  // 不在这里设置内容，避免初始化错误
  localContent.value = editor.getHtml()
}

// 内容变化
const handleChange = (editor) => {
  try {
    const html = editor.getHtml()
    localContent.value = html
    emit('change', html)
  } catch (error) {
    console.error('Failed to get editor content:', error)
  }
}

// 从markdown加载内容到编辑器
const loadMarkdownContent = () => {
  if (!markdownContent.value || !editorRef.value) {
    ElMessage.warning('没有可加载的内容')
    return
  }

  const lines = markdownContent.value.split('\n').filter(line => line.trim())
  if (lines.length === 0) {
    ElMessage.warning('内容为空')
    return
  }

  // 逐段插入内容，避免wangEditor解析错误
  try {
    const editor = editorRef.value

    // 先清空编辑器
    editor.clear()

    // 逐行处理并插入
    for (let line of lines) {
      const trimmed = line.trim()

      // 跳过代码块和分隔线
      if (trimmed.startsWith('```') || trimmed === '---') {
        continue
      }

      // 处理标题
      if (trimmed.startsWith('### ')) {
        const text = trimmed.substring(4).replace(/`/g, '')
        editor.insertNode({
          type: 'paragraph',
          children: [{ text: text }]
        })
        // 设置为h3
        setTimeout(() => {
          try {
            editor.addMark('bold', true) // 临时使用粗体标记
          } catch (e) {
            // ignore
          }
        }, 0)
      } else if (trimmed.startsWith('## ')) {
        const text = trimmed.substring(3).replace(/`/g, '')
        editor.insertNode({
          type: 'paragraph',
          children: [{ text: text }]
        })
      } else if (trimmed.startsWith('# ')) {
        const text = trimmed.substring(2).replace(/`/g, '')
        editor.insertNode({
          type: 'paragraph',
          children: [{ text: text }]
        })
      }
      // 处理列表
      else if (trimmed.match(/^[-*]\s+/)) {
        const text = trimmed.replace(/^[-*]\s+/, '').replace(/`/g, '')
        editor.insertNode({
          type: 'paragraph',
          children: [{ text: '• ' + text }]
        })
      } else if (trimmed.match(/^\d+\.\s+/)) {
        const text = trimmed.replace(/^\d+\.\s+/, '').replace(/`/g, '')
        editor.insertNode({
          type: 'paragraph',
          children: [{ text: text }]
        })
      }
      // 跳过引用
      else if (trimmed.startsWith('> ')) {
        continue
      }
      // 普通段落
      else if (trimmed.length > 0) {
        let text = trimmed.replace(/`([^`]+)`/g, '$1')
        text = text.replace(/\*\*([^*]+)\*\*/g, '$1')
        editor.insertNode({
          type: 'paragraph',
          children: [{ text: text }]
        })
      }
    }

    localContent.value = editor.getHtml()
    ElMessage.success('内容已加载')
  } catch (error) {
    console.error('Failed to load markdown:', error)
    ElMessage.error('加载内容失败')
  }
}

// 预览切换
const handlePreview = () => {
  showPreview.value = !showPreview.value
}

// 重置
const handleReset = () => {
  if (editorRef.value) {
    editorRef.value.clear()
    localContent.value = '<p><br></p>'
  }
  ElMessage.info('已重置编辑器')
}

// 保存
const handleSave = () => {
  if (!localContent.value || localContent.value.trim() === '' || localContent.value === '<p><br></p>') {
    ElMessage.warning('内容不能为空')
    return
  }
  lastSaved.value = '已保存'
  emit('save', localContent.value)
}

// 监听外部内容变化
watch(() => props.content, (newVal) => {
  markdownContent.value = newVal || ''
  // 不自动加载到编辑器，避免解析错误
  // 用户可以手动点击"加载脚本内容"按钮
})

// 销毁编辑器
onBeforeUnmount(() => {
  const editor = editorRef.value
  if (editor == null) return
  editor.destroy()
})

// 暴露方法
defineExpose({
  focus: () => editorRef.value?.focus(),
  getContent: () => localContent.value,
  setContent: (content) => {
    // 简单设置内容，不进行markdown转换
    if (content && content.includes('<')) {
      localContent.value = content
      if (editorRef.value) {
        try {
          editorRef.value.clear()
          // 只设置纯文本内容，避免HTML解析错误
          const text = content.replace(/<[^>]*>/g, '')
          editorRef.value.insertText(text)
        } catch (e) {
          console.error('Failed to set content:', e)
        }
      }
    }
  },
  loadMarkdown: loadMarkdownContent
})
</script>

<style scoped>
.wang-editor-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #FFFFFF;
  border-radius: 8px;
  border: 1px solid #E4E7ED;
  overflow: hidden;
}

.editor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #E4E7ED;
  background: #FAFBFC;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-left h3 {
  margin: 0;
  color: #1A5EB2;
  font-size: 16px;
  font-weight: 600;
}

.header-right {
  display: flex;
  gap: 8px;
}

.editor-body {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.editor-body.show-preview .editor-content {
  width: 50%;
  border-right: 1px solid #E4E7ED;
}

.editor-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.editor-toolbar {
  border-bottom: 1px solid #E4E7ED;
  flex-shrink: 0;
}

.editor-textarea {
  flex: 1;
  overflow-y: auto;
}

/* wangEditor 样式覆盖 */
:deep(.w-e-text-container) {
  background-color: #FFFFFF;
}

:deep(.w-e-toolbar) {
  background-color: #FAFBFC;
  border-bottom: 1px solid #E4E7ED;
}

:deep(.w-e-textarea) {
  background-color: #FFFFFF;
}

:deep(.w-e-text-placeholder) {
  color: #909399;
}

/* 预览面板 */
.preview-pane {
  width: 50%;
  padding: 24px;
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
  margin-top: 20px;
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

.preview-content :deep(p) {
  margin-bottom: 12px;
}

.preview-content :deep(strong) {
  font-weight: 600;
  color: #1A5EB2;
}

.preview-content :deep(a) {
  color: #1A5EB2;
  text-decoration: underline;
}

.preview-content :deep(ul),
.preview-content :deep(ol) {
  margin: 12px 0;
  padding-left: 24px;
}

.preview-content :deep(li) {
  margin: 6px 0;
}

.preview-content :deep(blockquote) {
  border-left: 4px solid #1A5EB2;
  padding: 12px 16px;
  margin: 16px 0;
  color: #606266;
  background-color: #F0F7FF;
  border-radius: 0 6px 6px 0;
}

.preview-content :deep(img) {
  max-width: 100%;
  border-radius: 8px;
  margin: 12px 0;
}

.preview-content :deep(pre) {
  background-color: #F5F7FA;
  border: 1px solid #E4E7ED;
  border-radius: 6px;
  padding: 16px;
  margin: 16px 0;
  overflow-x: auto;
}

.preview-content :deep(code) {
  background-color: #F0F7FF;
  color: #1A5EB2;
  padding: 2px 6px;
  border-radius: 4px;
  font-family: 'Courier New', monospace;
}

/* 状态栏 */
.editor-statusbar {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 8px 16px;
  border-top: 1px solid #E4E7ED;
  background: #FAFBFC;
  font-size: 13px;
  color: #909399;
}

.status-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

/* 自定义滚动条 */
.editor-textarea :deep(.w-e-text-scrollbar),
.preview-pane::-webkit-scrollbar {
  width: 8px;
}

.editor-textarea :deep(.w-e-text-scrollbar::-webkit-scrollbar-thumb),
.preview-pane::-webkit-scrollbar-thumb {
  background-color: #DCDFE6;
  border-radius: 4px;
}

.editor-textarea :deep(.w-e-text-scrollbar::-webkit-scrollbar-thumb:hover),
.preview-pane::-webkit-scrollbar-thumb:hover {
  background-color: #C0C4CC;
}
</style>
