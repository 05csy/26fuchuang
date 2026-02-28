<template>
  <div class="wysiwyg-editor-container">
    <div class="editor-header">
      <div class="header-left">
        <h3>课程脚本编辑器</h3>
        <el-tag type="info" size="small">富文本</el-tag>
      </div>
      <div class="header-right">
        <el-button @click="handlePreview" :icon="View" size="small">预览</el-button>
        <el-button @click="handleReset" :icon="RefreshLeft" size="small">重置</el-button>
        <el-button type="primary" @click="handleSave" :icon="Check" size="small">保存</el-button>
      </div>
    </div>

    <!-- 工具栏 -->
    <div class="editor-toolbar">
      <div class="toolbar-row">
        <!-- 标题选择 -->
        <el-select v-model="formatBlock" size="small" style="width: 100px" @change="applyFormatBlock">
          <el-option label="正文" value="p" />
          <el-option label="标题1" value="h1" />
          <el-option label="标题2" value="h2" />
          <el-option label="标题3" value="h3" />
        </el-select>

        <el-divider direction="vertical" />

        <!-- 文本格式 -->
        <el-button-group>
          <el-button size="small" @click="execCommand('bold')" :class="{ 'is-active': isCommandActive('bold') }">
            <strong>B</strong>
          </el-button>
          <el-button size="small" @click="execCommand('italic')" :class="{ 'is-active': isCommandActive('italic') }">
            <em>I</em>
          </el-button>
          <el-button size="small" @click="execCommand('underline')" :class="{ 'is-active': isCommandActive('underline') }">
            <u>U</u>
          </el-button>
          <el-button size="small" @click="execCommand('strikeThrough')" :class="{ 'is-active': isCommandActive('strikeThrough') }">
            <s>S</s>
          </el-button>
        </el-button-group>

        <el-divider direction="vertical" />

        <!-- 字体颜色 -->
        <el-dropdown @command="handleForeColor" trigger="click">
          <el-button size="small">
            <span class="color-indicator" style="color: #000000;">A</span>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <div class="color-picker-grid">
                <div
                  v-for="color in textColorOptions"
                  :key="color"
                  class="color-option"
                  :style="{ backgroundColor: color }"
                  @click="handleForeColor(color)"
                />
              </div>
            </el-dropdown-menu>
          </template>
        </el-dropdown>

        <!-- 背景颜色 -->
        <el-dropdown @command="handleBackColor" trigger="click">
          <el-button size="small">
            <span class="color-indicator bg-color">A</span>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <div class="color-picker-grid">
                <div
                  v-for="color in bgColorOptions"
                  :key="color"
                  class="color-option"
                  :style="{ backgroundColor: color }"
                  @click="handleBackColor(color)"
                />
              </div>
            </el-dropdown-menu>
          </template>
        </el-dropdown>

        <el-divider direction="vertical" />

        <!-- 列表 -->
        <el-button-group>
          <el-button size="small" @click="execCommand('insertUnorderedList')" :class="{ 'is-active': isCommandActive('insertUnorderedList') }">
            <el-icon><List /></el-icon>
          </el-button>
          <el-button size="small" @click="execCommand('insertOrderedList')" :class="{ 'is-active': isCommandActive('insertOrderedList') }">
            <span class="ol-icon">1.</span>
          </el-button>
        </el-button-group>

        <el-divider direction="vertical" />

        <!-- 对齐 -->
        <el-button-group>
          <el-button size="small" @click="execCommand('justifyLeft')" :class="{ 'is-active': isCommandActive('justifyLeft') }">
            <el-icon><AlignLeft /></el-icon>
          </el-button>
          <el-button size="small" @click="execCommand('justifyCenter')" :class="{ 'is-active': isCommandActive('justifyCenter') }">
            <el-icon><AlignCenter /></el-icon>
          </el-button>
          <el-button size="small" @click="execCommand('justifyRight')" :class="{ 'is-active': isCommandActive('justifyRight') }">
            <el-icon><AlignRight /></el-icon>
          </el-button>
        </el-button-group>

        <el-divider direction="vertical" />

        <!-- 插入 -->
        <el-button-group>
          <el-button size="small" @click="insertLink">
            <el-icon><Link /></el-icon>
          </el-button>
          <el-button size="small" @click="insertImage">
            <el-icon><Picture /></el-icon>
          </el-button>
        </el-button-group>

        <el-divider direction="vertical" />

        <!-- 清除格式 -->
        <el-button size="small" @click="execCommand('removeFormat')">
          <el-icon><RemoveFilled /></el-icon>
        </el-button>
      </div>
    </div>

    <!-- 编辑区域 -->
    <div class="editor-body" :class="{ 'show-preview': showPreview }">
      <div
        ref="editorRef"
        class="editor-content"
        contenteditable="true"
        @input="handleInput"
        @keydown="handleKeydown"
        @mouseup="updateToolbarState"
        @keyup="updateToolbarState"
        spellcheck="false"
      ></div>

      <!-- 预览区域 -->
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
import { ref, watch, nextTick, onMounted, computed } from 'vue'
import {
  View,
  RefreshLeft,
  Check,
  List,
  Link,
  Picture,
  RemoveFilled,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Document,
  Clock
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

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

const editorRef = ref(null)
const localContent = ref(props.content || '')
const showPreview = ref(false)
const formatBlock = ref('p')
const lastSaved = ref('未保存')

// 文字颜色选项
const textColorOptions = [
  '#000000', '#434343', '#666666', '#999999', '#B7B7B7', '#CCCCCC',
  '#D60000', '#E64A19', '#F57C00', '#F9A825', '#AFB42B', '#689F38',
  '#388E3C', '#00897B', '#00ACC1', '#039BE5', '#1E88E5', '#3949AB',
  '#5E35B1', '#8E24AA', '#D81B60', '#FF5252', '#FF7043', '#FFA726'
]

// 背景颜色选项
const bgColorOptions = [
  '#FFFFFF', '#FFEBEE', '#FCE4EC', '#F3E5F5', '#EDE7F6', '#E8EAF6',
  '#E3F2FD', '#E1F5FE', '#E0F7FA', '#E0F2F1', '#E8F5E9', '#F1F8E9',
  '#F9FBE7', '#FFFDE7', '#FFF8E1', '#FFF3E0', '#FFE0B2', '#FBE9E7',
  '#EFEBE9', '#FAFAFA', '#ECEFF1', '#CFD8DC', '#B0BEC5', '#90A4AE'
]

// 字数统计
const wordCount = computed(() => {
  const text = localContent.value.replace(/<[^>]*>/g, '')
  return text.length
})

// 初始化编辑器
const initEditor = () => {
  if (editorRef.value && localContent.value) {
    editorRef.value.innerHTML = localContent.value
  }
}

// 监听外部内容变化
watch(() => props.content, (newVal) => {
  if (newVal !== localContent.value) {
    localContent.value = newVal || ''
    if (editorRef.value) {
      editorRef.value.innerHTML = newVal || ''
    }
  }
})

// 执行编辑命令
const execCommand = (command, value = null) => {
  document.execCommand(command, false, value)
  editorRef.value?.focus()
  handleInput()
  updateToolbarState()
}

// 应用格式块
const applyFormatBlock = () => {
  if (formatBlock.value) {
    execCommand('formatBlock', `<${formatBlock.value}>`)
  }
}

// 前景色
const handleForeColor = (color) => {
  execCommand('foreColor', color)
}

// 背景色
const handleBackColor = (color) => {
  execCommand('hiliteColor', color)
}

// 检查命令是否激活
const isCommandActive = (command) => {
  return document.queryCommandState(command)
}

// 更新工具栏状态
const updateToolbarState = () => {
  // 触发重新渲染以更新激活状态
}

// 插入链接
const insertLink = () => {
  ElMessageBox.prompt('请输入链接地址', '插入链接', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputPattern: /^(https?:\/\/)?[\da-z\.-]+[\da-z\.-]*[/\w \.-]*\/?$/
  }).then(({ value }) => {
    let url = value
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url
    }
    execCommand('createLink', url)
  }).catch(() => {})
}

// 插入图片
const insertImage = () => {
  ElMessageBox.prompt('请输入图片地址', '插入图片', {
    confirmButtonText: '确定',
    cancelButtonText: '取消'
  }).then(({ value }) => {
    execCommand('insertImage', value)
  }).catch(() => {})
}

// 处理输入
const handleInput = () => {
  if (editorRef.value) {
    localContent.value = editorRef.value.innerHTML
    emit('change', localContent.value)
  }
}

// 处理键盘事件
const handleKeydown = (e) => {
  // 支持Tab键缩进
  if (e.key === 'Tab') {
    e.preventDefault()
    execCommand(e.shiftKey ? 'outdent' : 'indent')
  }

  // 支持快捷键
  if (e.ctrlKey || e.metaKey) {
    switch (e.key.toLowerCase()) {
      case 'b':
        e.preventDefault()
        execCommand('bold')
        break
      case 'i':
        e.preventDefault()
        execCommand('italic')
        break
      case 'u':
        e.preventDefault()
        execCommand('underline')
        break
      case 's':
        e.preventDefault()
        handleSave()
        break
    }
  }
}

// 预览切换
const handlePreview = () => {
  showPreview.value = !showPreview.value
}

// 重置
const handleReset = () => {
  localContent.value = props.content || ''
  if (editorRef.value) {
    editorRef.value.innerHTML = props.content || ''
  }
  ElMessage.info('已重置为原始内容')
}

// 保存
const handleSave = () => {
  if (!localContent.value || localContent.value.trim() === '') {
    ElMessage.warning('内容不能为空')
    return
  }
  lastSaved.value = '已保存'
  emit('save', localContent.value)
}

onMounted(() => {
  initEditor()
})

// 暴露方法
defineExpose({
  focus: () => editorRef.value?.focus(),
  getContent: () => localContent.value,
  setContent: (content) => {
    localContent.value = content || ''
    if (editorRef.value) {
      editorRef.value.innerHTML = content || ''
    }
  }
})
</script>

<style scoped>
.wysiwyg-editor-container {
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

.editor-toolbar {
  padding: 8px 16px;
  background: #FFFFFF;
  border-bottom: 1px solid #E4E7ED;
}

.toolbar-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.toolbar-row .el-button {
  transition: all 0.2s;
}

.toolbar-row .el-button.is-active {
  background-color: #1A5EB2;
  color: #FFFFFF;
}

.color-indicator {
  font-size: 16px;
  font-weight: bold;
  padding: 0 4px;
}

.bg-color {
  background: linear-gradient(135deg, #FFF 0%, #DDD 50%, #FFF 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: padding-box;
  position: relative;
}

.bg-color::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: #E74C3C;
}

.color-picker-grid {
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  gap: 4px;
  padding: 8px;
}

.color-option {
  width: 20px;
  height: 20px;
  border-radius: 4px;
  cursor: pointer;
  border: 2px solid #E4E7ED;
  transition: all 0.2s;
}

.color-option:hover {
  transform: scale(1.2);
  border-color: #1A5EB2;
}

.ol-icon {
  font-weight: bold;
  font-size: 14px;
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
  padding: 24px;
  overflow-y: auto;
  font-size: 15px;
  line-height: 1.8;
  color: #303133;
  outline: none;
  min-height: 400px;
}

.editor-content:empty:before {
  content: '开始输入课程脚本内容...';
  color: #909399;
  pointer-events: none;
}

/* 编辑器内样式 */
.editor-content h1,
.editor-content h2,
.editor-content h3 {
  color: #1A5EB2;
  margin-top: 20px;
  margin-bottom: 12px;
  line-height: 1.4;
}

.editor-content h1 {
  font-size: 28px;
  border-bottom: 2px solid #E4E7ED;
  padding-bottom: 8px;
}

.editor-content h2 {
  font-size: 22px;
  border-bottom: 1px solid #E4E7ED;
  padding-bottom: 6px;
}

.editor-content h3 {
  font-size: 18px;
}

.editor-content p {
  margin-bottom: 12px;
}

.editor-content strong {
  font-weight: 600;
  color: #1A5EB2;
}

.editor-content em {
  font-style: italic;
}

.editor-content u {
  text-decoration: underline;
}

.editor-content s {
  text-decoration: line-through;
}

.editor-content a {
  color: #1A5EB2;
  text-decoration: underline;
}

.editor-content ul,
.editor-content ol {
  margin: 12px 0;
  padding-left: 24px;
}

.editor-content li {
  margin: 6px 0;
}

.editor-content blockquote {
  border-left: 4px solid #1A5EB2;
  padding: 12px 16px;
  margin: 16px 0;
  color: #606266;
  background-color: #F0F7FF;
  border-radius: 0 6px 6px 0;
}

.editor-content img {
  max-width: 100%;
  border-radius: 8px;
  margin: 12px 0;
}

.editor-content pre {
  background-color: #F5F7FA;
  border: 1px solid #E4E7ED;
  border-radius: 6px;
  padding: 16px;
  margin: 16px 0;
  overflow-x: auto;
}

.editor-content code {
  background-color: #F0F7FF;
  color: #1A5EB2;
  padding: 2px 6px;
  border-radius: 4px;
  font-family: 'Courier New', Consolas, monospace;
  font-size: 14px;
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
.editor-content::-webkit-scrollbar,
.preview-pane::-webkit-scrollbar {
  width: 8px;
}

.editor-content::-webkit-scrollbar-thumb,
.preview-pane::-webkit-scrollbar-thumb {
  background-color: #DCDFE6;
  border-radius: 4px;
}

.editor-content::-webkit-scrollbar-thumb:hover,
.preview-pane::-webkit-scrollbar-thumb:hover {
  background-color: #C0C4CC;
}

/* 下拉菜单样式优化 */
:deep(.el-dropdown-menu__item) {
  padding: 0;
}

:deep(.el-dropdown-menu) {
  padding: 8px;
}
</style>
