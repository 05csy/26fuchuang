<template>
  <!-- 嵌入式模式（用于教师端布局） -->
  <div v-if="embedded" class="ai-panel-embedded">
    <!-- 面板内容 -->
    <div class="ai-panel-content">
      <!-- 头部 -->
      <div class="panel-header">
        <div class="header-left">
          <el-icon class="header-icon" :size="22"><ChatDotRound /></el-icon>
          <span class="header-title">AI 助手</span>
          <el-tag :type="statusType" size="small" effect="dark">{{ statusText }}</el-tag>
        </div>
        <div class="header-right">
          <el-popover placement="bottom-end" trigger="click" :width="220">
            <template #reference>
              <el-button circle size="small" class="settings-btn">
                <el-icon><Setting /></el-icon>
              </el-button>
            </template>
            <div class="voice-settings">
              <div class="setting-row">
                <span>语音播报</span>
                <el-switch v-model="enableSpeech" size="small" />
              </div>
              <div class="setting-row">
                <span>自动续听</span>
                <el-switch v-model="autoStartRecognition" size="small" />
              </div>
            </div>
          </el-popover>
          <el-button circle size="small" :icon="Close" @click="close" />
        </div>
      </div>

      <!-- 临时识别文字 -->
      <div v-if="interimText" class="interim-bar">
        <el-icon><Microphone /></el-icon>
        <span>{{ interimText }}</span>
      </div>

      <!-- 消息列表 -->
      <div class="messages-container" ref="messagesContainer">
        <div
          v-for="(msg, index) in messages"
          :key="index"
          class="message-item"
          :class="msg.role"
        >
          <div class="message-avatar">
            <el-icon v-if="msg.role === 'ai'" :size="18"><MagicStick /></el-icon>
            <el-icon v-else :size="18"><User /></el-icon>
          </div>
          <div class="message-content">
            <div class="message-bubble">
              <div class="message-text" v-html="formatMessage(msg.content)"></div>
              <div v-if="msg.isStreaming" class="streaming-cursor"></div>
            </div>
          </div>
        </div>

        <!-- 思考中 -->
        <div v-if="isRequesting && !isStreamingResponse" class="message-item ai">
          <div class="message-avatar">
            <el-icon :size="18"><MagicStick /></el-icon>
          </div>
          <div class="message-content">
            <div class="message-bubble typing">
              <div class="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 输入区 -->
      <div class="input-area">
        <el-input
          v-model="inputMessage"
          type="textarea"
          :rows="2"
          placeholder="输入问题... (Ctrl+Enter 发送)"
          :disabled="isRequesting"
          @keydown.enter.ctrl="sendMessage"
          @keydown.enter.meta="sendMessage"
        />
        <div class="input-actions">
          <div class="left-actions">
            <el-button
              :type="isListening ? 'danger' : 'primary'"
              plain
              size="small"
              :icon="Microphone"
              @click="toggleVoiceRecognition"
            >
              {{ isListening ? '停止' : '语音' }}
            </el-button>
            <el-button
              v-if="canStopResponse"
              type="warning"
              plain
              size="small"
              :icon="VideoPause"
              @click="stopResponse()"
            >
              中断
            </el-button>
          </div>
          <el-button
            type="primary"
            size="small"
            :icon="Promotion"
            :loading="isRequesting"
            :disabled="!inputMessage.trim()"
            @click="sendMessage"
          >
            发送
          </el-button>
        </div>
      </div>
    </div>
  </div>

  <!-- 独立模式（用于学生端布局） -->
  <Teleport to="body" v-else>
    <Transition name="panel-slide">
      <div
        v-if="visible"
        class="global-ai-panel"
        :style="{ width: panelWidth + 'px' }"
      >
        <!-- 左侧拖拽手柄 -->
        <div
          class="resize-handle"
          @mousedown="startResize"
        >
          <div class="handle-dots">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>

        <!-- 面板内容 -->
        <div class="ai-panel-content">
          <!-- 头部 -->
          <div class="panel-header">
            <div class="header-left">
              <el-icon class="header-icon" :size="22"><ChatDotRound /></el-icon>
              <span class="header-title">AI 助手</span>
              <el-tag :type="statusType" size="small" effect="dark">{{ statusText }}</el-tag>
            </div>
            <div class="header-right">
              <el-popover placement="bottom-end" trigger="click" :width="220">
                <template #reference>
                  <el-button circle size="small" class="settings-btn">
                    <el-icon><Setting /></el-icon>
                  </el-button>
                </template>
                <div class="voice-settings">
                  <div class="setting-row">
                    <span>语音播报</span>
                    <el-switch v-model="enableSpeech" size="small" />
                  </div>
                  <div class="setting-row">
                    <span>自动续听</span>
                    <el-switch v-model="autoStartRecognition" size="small" />
                  </div>
                </div>
              </el-popover>
              <el-button circle size="small" :icon="Close" @click="close" />
            </div>
          </div>

          <!-- 临时识别文字 -->
          <div v-if="interimText" class="interim-bar">
            <el-icon><Microphone /></el-icon>
            <span>{{ interimText }}</span>
          </div>

          <!-- 消息列表 -->
          <div class="messages-container" ref="messagesContainer">
            <div
              v-for="(msg, index) in messages"
              :key="index"
              class="message-item"
              :class="msg.role"
            >
              <div class="message-avatar">
                <el-icon v-if="msg.role === 'ai'" :size="18"><MagicStick /></el-icon>
                <el-icon v-else :size="18"><User /></el-icon>
              </div>
              <div class="message-content">
                <div class="message-bubble">
                  <div class="message-text" v-html="formatMessage(msg.content)"></div>
                  <div v-if="msg.isStreaming" class="streaming-cursor"></div>
                </div>
              </div>
            </div>

            <!-- 思考中 -->
            <div v-if="isRequesting && !isStreamingResponse" class="message-item ai">
              <div class="message-avatar">
                <el-icon :size="18"><MagicStick /></el-icon>
              </div>
              <div class="message-content">
                <div class="message-bubble typing">
                  <div class="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 输入区 -->
          <div class="input-area">
            <el-input
              v-model="inputMessage"
              type="textarea"
              :rows="2"
              placeholder="输入问题... (Ctrl+Enter 发送)"
              :disabled="isRequesting"
              @keydown.enter.ctrl="sendMessage"
              @keydown.enter.meta="sendMessage"
            />
            <div class="input-actions">
              <div class="left-actions">
                <el-button
                  :type="isListening ? 'danger' : 'primary'"
                  plain
                  size="small"
                  :icon="Microphone"
                  @click="toggleVoiceRecognition"
                >
                  {{ isListening ? '停止' : '语音' }}
                </el-button>
                <el-button
                  v-if="canStopResponse"
                  type="warning"
                  plain
                  size="small"
                  :icon="VideoPause"
                  @click="stopResponse()"
                >
                  中断
                </el-button>
              </div>
              <el-button
                type="primary"
                size="small"
                :icon="Promotion"
                :loading="isRequesting"
                :disabled="!inputMessage.trim()"
                @click="sendMessage"
              >
                发送
              </el-button>
            </div>
          </div>
        </div>
      </div>
    </Transition>

    <!-- 左下角呼出按钮 -->
    <Transition name="button-fade">
      <button
        v-if="!visible"
        class="ai-trigger-btn"
        @click="open"
      >
        <el-icon :size="24"><ChatDotRound /></el-icon>
        <span>AI 助手</span>
      </button>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import {
  ChatDotRound,
  Close,
  MagicStick,
  User,
  Microphone,
  Setting,
  VideoPause,
  Promotion
} from '@element-plus/icons-vue'
import { askAiQuestion } from '@/api'
import { SpeechRecognitionService, SpeechSynthesisService } from '@/services/voice'

const STREAM_INTERVAL_MS = 24
const STREAM_CHUNK_SIZE = 2
const DUPLICATE_TRANSCRIPT_WINDOW_MS = 1500
const ERROR_DEDUP_WINDOW_MS = 3000
const MIN_PANEL_WIDTH = 320
const MAX_PANEL_WIDTH = 800
const DEFAULT_PANEL_WIDTH = 400

const STORAGE_KEYS = {
  enableSpeech: 'global_ai_enable_speech',
  autoListen: 'global_ai_auto_listen',
  panelWidth: 'global_ai_panel_width'
}

const WELCOME_MESSAGE = '你好，我是 AI 助手。有什么可以帮助你的吗？'

const props = defineProps({
  context: {
    type: String,
    default: ''
  },
  embedded: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['open', 'close', 'width-change'])

// 面板状态
const visible = ref(false)
const panelWidth = ref(readNumber(STORAGE_KEYS.panelWidth, DEFAULT_PANEL_WIDTH))

// 消息相关
const messages = ref([
  {
    role: 'ai',
    content: WELCOME_MESSAGE,
    isStreaming: false
  }
])
const inputMessage = ref('')
const isRequesting = ref(false)
const isStreamingResponse = ref(false)
const messagesContainer = ref(null)
const currentStreamingMessageIndex = ref(-1)

// 语音相关
const isListening = ref(false)
const isSpeaking = ref(false)
const interimText = ref('')
const enableSpeech = ref(readBoolean(STORAGE_KEYS.enableSpeech, true))
const autoStartRecognition = ref(readBoolean(STORAGE_KEYS.autoListen, false))

let recognitionService = null
let synthesisService = null
let activeRequestId = 0
let activeStreamToken = null
let allowAutoStartAfterSpeech = true
let hasUnmounted = false
let lastFinalTranscript = ''
let lastFinalTranscriptAt = 0
let lastRecognitionErrorKey = ''
let lastRecognitionErrorAt = 0

// 拖拽调整宽度相关（仅独立模式）
let isResizing = false
let startX = 0
let startWidth = 0

const supportsRecognition = SpeechRecognitionService.isSupported()
const supportsSynthesis = SpeechSynthesisService.isSupported()

const canStopResponse = computed(() => isRequesting.value || isStreamingResponse.value || isSpeaking.value)

const statusText = computed(() => {
  if (isListening.value) return '聆听中'
  if (isRequesting.value) return '思考中'
  if (isStreamingResponse.value) return '回复中'
  if (isSpeaking.value) return '播报中'
  return '在线'
})

const statusType = computed(() => {
  if (isListening.value) return 'warning'
  if (isRequesting.value) return 'warning'
  if (isStreamingResponse.value) return 'primary'
  if (isSpeaking.value) return 'success'
  return 'success'
})

function readBoolean(key, fallback) {
  try {
    const value = localStorage.getItem(key)
    if (value === null) return fallback
    return value === 'true'
  } catch {
    return fallback
  }
}

function readNumber(key, fallback) {
  try {
    const value = localStorage.getItem(key)
    if (value === null) return fallback
    const num = parseInt(value, 10)
    return isNaN(num) ? fallback : num
  } catch {
    return fallback
  }
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

function normalizeTranscript(text = '') {
  return text.replace(/\s+/g, ' ').trim()
}

function isDuplicateTranscript(transcript) {
  const now = Date.now()
  const duplicated = transcript === lastFinalTranscript && now - lastFinalTranscriptAt < DUPLICATE_TRANSCRIPT_WINDOW_MS
  lastFinalTranscript = transcript
  lastFinalTranscriptAt = now
  return duplicated
}

function formatMessage(content) {
  if (!content) return ''
  return content
    .replace(/\n/g, '<br>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/`(.*?)`/g, '<code>$1</code>')
}

async function scrollToBottom() {
  await nextTick()
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

function addSystemMessage(content) {
  messages.value.push({
    role: 'ai',
    content,
    isStreaming: false
  })
  void scrollToBottom()
}

// 拖拽调整宽度（仅独立模式）
function startResize(e) {
  if (props.embedded) return // 嵌入式模式不由组件自己处理拖拽
  isResizing = true
  startX = e.clientX
  startWidth = panelWidth.value

  document.addEventListener('mousemove', onResize)
  document.addEventListener('mouseup', stopResize)
  document.body.style.cursor = 'ew-resize'
  document.body.style.userSelect = 'none'
}

function onResize(e) {
  if (!isResizing) return

  const deltaX = startX - e.clientX
  const newWidth = Math.max(MIN_PANEL_WIDTH, Math.min(MAX_PANEL_WIDTH, startWidth + deltaX))

  panelWidth.value = newWidth
  localStorage.setItem(STORAGE_KEYS.panelWidth, String(newWidth))
  emit('width-change', newWidth)
}

function stopResize() {
  isResizing = false
  document.removeEventListener('mousemove', onResize)
  document.removeEventListener('mouseup', stopResize)
  document.body.style.cursor = ''
  document.body.style.userSelect = ''
}

// 外部更新宽度（嵌入式模式使用）
function updateWidth(width) {
  panelWidth.value = width
}

// 语音服务设置
function setupVoiceServices() {
  if (supportsRecognition) {
    recognitionService = new SpeechRecognitionService({
      lang: 'zh-CN',
      continuous: false,
      interimResults: true
    })

    recognitionService
      .onStart(() => {
        isListening.value = true
        interimText.value = ''
      })
      .onResult((result) => {
        if (result.isFinal) {
          const transcript = normalizeTranscript(result.transcript)
          interimText.value = ''
          if (!transcript || isDuplicateTranscript(transcript)) return
          void sendMessage(transcript)
          return
        }
        interimText.value = normalizeTranscript(result.transcript)
      })
      .onError((error) => {
        isListening.value = false
        interimText.value = ''

        const normalizedError = String(error || 'unknown')
        const errorKey = normalizedError.split(':')[0]
        const now = Date.now()
        const isDuplicateError = (
          errorKey === lastRecognitionErrorKey &&
          now - lastRecognitionErrorAt < ERROR_DEDUP_WINDOW_MS
        )
        if (isDuplicateError) return

        lastRecognitionErrorKey = errorKey
        lastRecognitionErrorAt = now

        if (normalizedError.includes('no-speech')) return

        addSystemMessage(`语音识别失败：${normalizedError}`)
      })
      .onEnd(() => {
        isListening.value = false
      })
  }

  if (supportsSynthesis) {
    synthesisService = new SpeechSynthesisService()
    synthesisService
      .onStart(() => {
        isSpeaking.value = true
      })
      .onEnd(() => {
        isSpeaking.value = false

        if (!autoStartRecognition.value || !allowAutoStartAfterSpeech || hasUnmounted) {
          allowAutoStartAfterSpeech = true
          return
        }

        setTimeout(() => {
          if (hasUnmounted || isListening.value || isRequesting.value || isStreamingResponse.value) return
          toggleVoiceRecognition()
        }, 360)
      })
  }
}

async function streamAssistantMessage(content, requestId) {
  const message = {
    role: 'ai',
    content: '',
    isStreaming: true
  }

  const index = messages.value.push(message) - 1
  currentStreamingMessageIndex.value = index
  isStreamingResponse.value = true

  const token = Symbol('stream')
  activeStreamToken = token
  const chars = Array.from(content || '')

  if (!chars.length) {
    message.isStreaming = false
    currentStreamingMessageIndex.value = -1
    activeStreamToken = null
    isStreamingResponse.value = false
    return
  }

  for (let i = 0; i < chars.length; i += STREAM_CHUNK_SIZE) {
    if (requestId !== activeRequestId || token !== activeStreamToken) {
      if (message.isStreaming) {
        message.isStreaming = false
      }
      if (currentStreamingMessageIndex.value === index) {
        currentStreamingMessageIndex.value = -1
      }
      if (activeStreamToken === token) {
        activeStreamToken = null
      }
      isStreamingResponse.value = false
      await scrollToBottom()
      return
    }

    message.content += chars.slice(i, i + STREAM_CHUNK_SIZE).join('')
    if (i % (STREAM_CHUNK_SIZE * 8) === 0) {
      await scrollToBottom()
    }
    await sleep(STREAM_INTERVAL_MS)
  }

  message.isStreaming = false
  currentStreamingMessageIndex.value = -1
  activeStreamToken = null
  isStreamingResponse.value = false
  await scrollToBottom()

  if (enableSpeech.value && synthesisService && message.content.trim()) {
    allowAutoStartAfterSpeech = true
    synthesisService.speak(message.content)
  }
}

async function requestAiAnswer(userMessage) {
  const requestId = activeRequestId + 1
  activeRequestId = requestId
  isRequesting.value = true

  try {
    const result = await askAiQuestion(userMessage, props.context)
    if (requestId !== activeRequestId) return

    const answer = result?.data?.answer || '抱歉，暂时没有可用回复。'
    isRequesting.value = false
    await streamAssistantMessage(answer, requestId)
  } catch {
    if (requestId !== activeRequestId) return
    isRequesting.value = false
    addSystemMessage('处理请求时出现错误，请稍后重试。')
  } finally {
    if (requestId === activeRequestId && !isStreamingResponse.value) {
      isRequesting.value = false
    }
  }
}

async function sendMessage(externalMessage = '') {
  const message = normalizeTranscript(externalMessage || inputMessage.value)
  if (!message) return

  if (isRequesting.value || isStreamingResponse.value) {
    stopResponse()
  }

  if (isListening.value) {
    recognitionService?.stop()
  }

  if (isSpeaking.value) {
    allowAutoStartAfterSpeech = false
    synthesisService?.stop()
  }

  messages.value.push({
    role: 'user',
    content: message,
    isStreaming: false
  })

  inputMessage.value = ''
  await scrollToBottom()
  await requestAiAnswer(message)
}

function stopResponse(options = {}) {
  const {
    appendInterruptedTag = true,
    suppressAutoRecognition = true
  } = options

  if (suppressAutoRecognition) {
    allowAutoStartAfterSpeech = false
  }

  const hasActiveAiResponse = isRequesting.value || isStreamingResponse.value
  if (hasActiveAiResponse) {
    activeRequestId += 1
    isRequesting.value = false
    isStreamingResponse.value = false
    activeStreamToken = null

    if (currentStreamingMessageIndex.value !== -1) {
      const streamMessage = messages.value[currentStreamingMessageIndex.value]
      if (streamMessage) {
        if (appendInterruptedTag && streamMessage.content?.trim()) {
          streamMessage.content = `${streamMessage.content} [已中断]`
        } else if (!streamMessage.content?.trim()) {
          streamMessage.content = appendInterruptedTag ? '已中断当前回答。' : ''
        }
        streamMessage.isStreaming = false
      }

      if (streamMessage && !streamMessage.content?.trim()) {
        messages.value.splice(currentStreamingMessageIndex.value, 1)
      }
      currentStreamingMessageIndex.value = -1
    }
  }

  synthesisService?.stop()
  void scrollToBottom()
}

function toggleVoiceRecognition() {
  if (!recognitionService) {
    addSystemMessage('当前浏览器不支持语音识别，请使用 Chrome 或 Edge。')
    return
  }

  if (isListening.value) {
    recognitionService.stop()
    return
  }

  if (isRequesting.value || isStreamingResponse.value) {
    stopResponse()
  }

  if (isSpeaking.value) {
    allowAutoStartAfterSpeech = false
    synthesisService?.stop()
  }

  recognitionService.start()
}

function open() {
  visible.value = true
  emit('open')
  emit('width-change', panelWidth.value)
  void scrollToBottom()
}

function close() {
  visible.value = false
  emit('close')
  stopResponse({ appendInterruptedTag: false, suppressAutoRecognition: true })
  recognitionService?.abort()
  interimText.value = ''
  isListening.value = false
}

// 监听设置变化
watch(enableSpeech, (value) => {
  localStorage.setItem(STORAGE_KEYS.enableSpeech, String(value))
  if (!value) {
    synthesisService?.stop()
  }
})

watch(autoStartRecognition, (value) => {
  localStorage.setItem(STORAGE_KEYS.autoListen, String(value))
})

watch(() => messages.value.length, () => {
  void scrollToBottom()
})

onMounted(() => {
  setupVoiceServices()
})

onBeforeUnmount(() => {
  hasUnmounted = true
  stopResponse({ appendInterruptedTag: false, suppressAutoRecognition: true })
  recognitionService?.abort()
  synthesisService?.stop()

  // 清理拖拽事件监听
  document.removeEventListener('mousemove', onResize)
  document.removeEventListener('mouseup', stopResize)
})

defineExpose({
  open,
  close,
  addSystemMessage,
  updateWidth
})
</script>

<style scoped>
/* 嵌入式模式容器 */
.ai-panel-embedded {
  width: 100%;
  height: 100%;
  display: flex;
  background: #ffffff;
}

/* 全局面板（独立模式） */
.global-ai-panel {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  display: flex;
  background: #ffffff;
  box-shadow: -4px 0 16px rgba(0, 0, 0, 0.1);
  z-index: 1000;
}

.resize-handle {
  width: 6px;
  height: 100%;
  background: #f0f2f5;
  cursor: ew-resize;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: background 0.2s;
}

.resize-handle:hover {
  background: #1a5eb2;
}

.handle-dots {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.handle-dots span {
  width: 3px;
  height: 3px;
  background: #909399;
  border-radius: 50%;
}

.resize-handle:hover .handle-dots span {
  background: #ffffff;
}

.ai-panel-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-bottom: 1px solid #e4e7ed;
  background: linear-gradient(135deg, #1a5eb2 0%, #2e7de8 100%);
  color: #ffffff;
  flex-shrink: 0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.header-icon {
  flex-shrink: 0;
}

.header-title {
  font-size: 15px;
  font-weight: 600;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 6px;
}

.settings-btn {
  border: none;
  color: #ffffff;
  background: rgba(255, 255, 255, 0.2);
}

.settings-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

.voice-settings {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.setting-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 14px;
  color: #303133;
}

.interim-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  background: #f0f7ff;
  border-bottom: 1px solid #e4e7ed;
  color: #1a5eb2;
  font-size: 13px;
  flex-shrink: 0;
}

.messages-container {
  flex: 1;
  padding: 16px;
  overflow-y: auto;
  background-color: #fafbfc;
}

.message-item {
  display: flex;
  gap: 10px;
  margin-bottom: 16px;
}

.message-item.user {
  flex-direction: row-reverse;
}

.message-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.message-item.ai .message-avatar {
  background: linear-gradient(135deg, #1a5eb2 0%, #2e7de8 100%);
  color: #ffffff;
}

.message-item.user .message-avatar {
  background-color: #67c23a;
  color: #ffffff;
}

.message-content {
  max-width: 80%;
}

.message-bubble {
  background: #ffffff;
  padding: 10px 14px;
  border-radius: 12px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.06);
}

.message-item.ai .message-bubble {
  border-top-left-radius: 4px;
}

.message-item.user .message-bubble {
  background: linear-gradient(135deg, #1a5eb2 0%, #2e7de8 100%);
  color: #ffffff;
  border-top-right-radius: 4px;
}

.message-text {
  font-size: 14px;
  line-height: 1.6;
  word-break: break-word;
}

.message-text :deep(code) {
  background-color: rgba(0, 0, 0, 0.1);
  color: inherit;
  padding: 2px 6px;
  border-radius: 4px;
  font-family: 'Courier New', monospace;
}

.message-item.user .message-text :deep(code) {
  background-color: rgba(255, 255, 255, 0.2);
}

.streaming-cursor {
  width: 2px;
  height: 14px;
  margin-top: 4px;
  background: currentColor;
  animation: blink 1s steps(1) infinite;
  display: inline-block;
}

.typing {
  padding: 12px 16px;
}

.typing-indicator {
  display: flex;
  gap: 4px;
}

.typing-indicator span {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: #dcdfe6;
  animation: typing 1.4s infinite;
}

.typing-indicator span:nth-child(2) {
  animation-delay: 0.2s;
}

.typing-indicator span:nth-child(3) {
  animation-delay: 0.4s;
}

.input-area {
  padding: 12px 16px;
  border-top: 1px solid #e4e7ed;
  background-color: #ffffff;
  flex-shrink: 0;
}

.input-area :deep(.el-textarea__inner) {
  border-radius: 8px;
  resize: none;
  font-size: 14px;
}

.input-actions {
  margin-top: 10px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.left-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.messages-container::-webkit-scrollbar {
  width: 5px;
}

.messages-container::-webkit-scrollbar-thumb {
  background-color: #dcdfe6;
  border-radius: 3px;
}

/* AI 呼出按钮（独立模式） */
.ai-trigger-btn {
  position: fixed;
  right: 20px;
  bottom: 20px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  background: linear-gradient(135deg, #1a5eb2 0%, #2e7de8 100%);
  color: #ffffff;
  border: none;
  border-radius: 50px;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(26, 94, 178, 0.35);
  z-index: 999;
  transition: all 0.3s ease;
}

.ai-trigger-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(26, 94, 178, 0.45);
}

/* 动画 */
.panel-slide-enter-active {
  transition: transform 0.3s ease;
}

.panel-slide-leave-active {
  transition: transform 0.3s ease;
}

.panel-slide-enter-from {
  transform: translateX(100%);
}

.panel-slide-leave-to {
  transform: translateX(100%);
}

.button-fade-enter-active,
.button-fade-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.button-fade-enter-from,
.button-fade-leave-to {
  opacity: 0;
  transform: translateY(10px);
}

@keyframes typing {
  0%, 60%, 100% {
    transform: translateY(0);
    background-color: #dcdfe6;
  }
  30% {
    transform: translateY(-8px);
    background-color: #1a5eb2;
  }
}

@keyframes blink {
  0%, 50% {
    opacity: 1;
  }
  51%, 100% {
    opacity: 0;
  }
}
</style>
