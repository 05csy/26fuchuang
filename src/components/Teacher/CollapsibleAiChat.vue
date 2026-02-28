<template>
  <div
    class="collapsible-ai-chat"
    :class="{ 'collapsed': isCollapsed, 'expanded': isExpanded }"
    :style="panelStyle"
  >
    <!-- 收缩状态的按钮 -->
    <div v-if="isCollapsed" class="collapsed-btn" @click="toggleCollapse">
      <el-icon :size="24"><ChatDotRound /></el-icon>
      <span class="btn-text">AI</span>
    </div>

    <!-- 展开状态的聊天面板 -->
    <template v-else>
      <!-- 头部 -->
      <div class="chat-header">
        <div class="header-main">
          <div class="header-left">
            <el-icon class="chat-icon"><ChatDotRound /></el-icon>
            <span class="chat-title">AI 助手</span>
          </div>
          <div class="header-center">
            <el-tag :type="statusType" size="small" effect="dark" class="status-tag">
              {{ statusText }}
            </el-tag>
          </div>
        </div>
        <div class="header-actions">
          <el-tooltip content="设置">
            <el-button circle size="small" @click="showSettings = !showSettings">
              <el-icon><Setting /></el-icon>
            </el-button>
          </el-tooltip>
          <el-tooltip :content="isExpanded ? '还原' : '全屏'">
            <el-button circle size="small" @click="toggleExpand">
              <el-icon><FullScreen /></el-icon>
            </el-button>
          </el-tooltip>
          <el-tooltip content="收起">
            <el-button circle size="small" @click="toggleCollapse">
              <el-icon><DArrowRight /></el-icon>
            </el-button>
          </el-tooltip>
        </div>
      </div>

      <!-- 设置面板 -->
      <div v-if="showSettings" class="settings-panel">
        <div class="setting-item">
          <span>语音播报</span>
          <el-switch v-model="enableSpeech" size="small" />
        </div>
        <div class="setting-item">
          <span>自动续听</span>
          <el-switch v-model="autoStartRecognition" size="small" />
        </div>
      </div>

      <!-- 临时文本显示 -->
      <div v-if="interimText" class="interim-bar">
        <el-icon><Microphone /></el-icon>
        <span>{{ interimText }}</span>
      </div>

      <!-- 消息区域 -->
      <div class="chat-messages" ref="messagesContainer">
        <div
          v-for="(msg, index) in messages"
          :key="index"
          class="message-item"
          :class="msg.role"
        >
          <div class="message-avatar">
            <el-icon v-if="msg.role === 'ai'" :size="20"><MagicStick /></el-icon>
            <el-icon v-else :size="20"><User /></el-icon>
          </div>
          <div class="message-content">
            <div class="message-bubble">
              <div class="message-text" v-html="formatMessage(msg.content)"></div>
              <div v-if="msg.isStreaming" class="streaming-cursor"></div>
              <div class="message-time">{{ formatTime(msg.timestamp) }}</div>
            </div>

            <el-card v-if="msg.exercise" class="exercise-card" shadow="never">
              <template #header>
                <div class="exercise-header">
                  <el-icon><EditPen /></el-icon>
                  <span>巩固练习</span>
                </div>
              </template>
              <div class="exercise-content">
                <p class="exercise-question">{{ msg.exercise.question }}</p>
                <div class="exercise-options">
                  <el-radio-group v-model="msg.userAnswer" :disabled="msg.showAnswer">
                    <el-radio
                      v-for="(option, idx) in msg.exercise.options"
                      :key="idx"
                      :label="option.charAt(0)"
                      :class="{
                        'correct-option': msg.showAnswer && option.charAt(0) === msg.exercise.correctAnswer,
                        'wrong-option': msg.showAnswer && msg.userAnswer === option.charAt(0) && option.charAt(0) !== msg.exercise.correctAnswer
                      }"
                    >
                      {{ option }}
                    </el-radio>
                  </el-radio-group>
                </div>
                <div v-if="msg.showAnswer" class="exercise-explanation">
                  <el-alert type="success" :closable="false">
                    {{ msg.exercise.explanation }}
                  </el-alert>
                </div>
                <div class="exercise-actions">
                  <el-button
                    v-if="!msg.showAnswer && msg.userAnswer"
                    type="primary"
                    size="small"
                    @click="showExerciseAnswer(index)"
                  >
                    提交答案
                  </el-button>
                  <el-button
                    v-if="msg.showAnswer"
                    type="success"
                    size="small"
                    plain
                    @click="resetExercise(index)"
                  >
                    重新作答
                  </el-button>
                </div>
              </div>
            </el-card>
          </div>
        </div>

        <div v-if="isRequesting && !isStreamingResponse" class="message-item ai">
          <div class="message-avatar">
            <el-icon :size="20"><MagicStick /></el-icon>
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

      <!-- 输入区域 -->
      <div class="chat-input-area">
        <el-input
          v-model="inputMessage"
          type="textarea"
          :rows="2"
          placeholder="输入问题..."
          :disabled="isRequesting"
          @keydown.enter.ctrl="sendMessage"
          @keydown.enter.meta="sendMessage"
        />
        <div class="input-actions">
          <div class="left-actions">
            <el-button
              class="voice-btn"
              :type="isListening ? 'danger' : 'primary'"
              plain
              :icon="Microphone"
              size="small"
              @click="toggleVoiceRecognition"
            >
              {{ isListening ? '停止' : '语音' }}
            </el-button>
            <el-button
              v-if="canStopResponse"
              class="stop-btn"
              type="warning"
              plain
              :icon="VideoPause"
              size="small"
              @click="stopResponse()"
            >
              中断
            </el-button>
          </div>
          <div class="right-actions">
            <el-button
              type="primary"
              :icon="Promotion"
              size="small"
              :loading="isRequesting"
              :disabled="!inputMessage.trim()"
              @click="sendMessage"
            >
              发送
            </el-button>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, watch, onMounted, onBeforeUnmount } from 'vue'
import {
  ChatDotRound,
  MagicStick,
  User,
  EditPen,
  Promotion,
  Microphone,
  Setting,
  VideoPause,
  DArrowRight,
  FullScreen
} from '@element-plus/icons-vue'
import { askAiQuestion } from '@/api'
import { SpeechRecognitionService, SpeechSynthesisService } from '@/services/voice'

const STREAM_INTERVAL_MS = 24
const STREAM_CHUNK_SIZE = 2
const DUPLICATE_TRANSCRIPT_WINDOW_MS = 1500
const ERROR_DEDUP_WINDOW_MS = 3000
const MIN_WIDTH = 280
const DEFAULT_WIDTH = 360

const STORAGE_KEYS = {
  enableSpeech: 'teacher_ai_enable_speech',
  autoListen: 'teacher_ai_auto_listen',
  panelWidth: 'teacher_ai_panel_width'
}

const WELCOME_MESSAGE = '你好，我是 AI 助手。有什么可以帮你的吗？'

const props = defineProps({
  context: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['response', 'collapse'])

const isCollapsed = ref(false)
const isExpanded = ref(false)
const showSettings = ref(false)
const panelWidth = ref(readNumber(STORAGE_KEYS.panelWidth, DEFAULT_WIDTH))
const isResizing = ref(false)

const messages = ref([
  {
    role: 'ai',
    content: WELCOME_MESSAGE,
    timestamp: new Date(),
    exercise: null,
    isStreaming: false
  }
])
const inputMessage = ref('')
const isRequesting = ref(false)
const isStreamingResponse = ref(false)
const isListening = ref(false)
const isSpeaking = ref(false)
const interimText = ref('')
const messagesContainer = ref(null)
const currentStreamingMessageIndex = ref(-1)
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

const supportsRecognition = SpeechRecognitionService.isSupported()
const supportsSynthesis = SpeechSynthesisService.isSupported()

const isBrowserSupported = computed(() => supportsRecognition && supportsSynthesis)
const canStopResponse = computed(() => isRequesting.value || isStreamingResponse.value || isSpeaking.value)

const panelStyle = computed(() => {
  if (isCollapsed.value) {
    return {}
  }
  return {
    width: isExpanded.value ? '100%' : `${panelWidth.value}px`
  }
})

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
  } catch (_error) {
    return fallback
  }
}

function readNumber(key, fallback) {
  try {
    const value = localStorage.getItem(key)
    if (value === null) return fallback
    return Number(value)
  } catch (_error) {
    return fallback
  }
}

function sleep(ms) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms)
  })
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

function formatTime(timestamp) {
  if (!timestamp) return ''
  const date = new Date(timestamp)
  return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
}

async function scrollToBottom() {
  await nextTick()
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

function toggleCollapse() {
  isCollapsed.value = !isCollapsed.value
  emit('collapse', isCollapsed.value)
}

function toggleExpand() {
  isExpanded.value = !isExpanded.value
}

function addSystemMessage(content) {
  messages.value.push({
    role: 'ai',
    content,
    timestamp: new Date(),
    exercise: null,
    isStreaming: false
  })
  void scrollToBottom()
}

function showExerciseAnswer(index) {
  const message = messages.value[index]
  if (message) {
    message.showAnswer = true
  }
}

function resetExercise(index) {
  const message = messages.value[index]
  if (message) {
    message.userAnswer = null
    message.showAnswer = false
  }
}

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

        window.setTimeout(() => {
          if (hasUnmounted || isListening.value || isRequesting.value || isStreamingResponse.value) return
          toggleVoiceRecognition()
        }, 360)
      })
  }
}

async function streamAssistantMessage(content, exercise, requestId) {
  const message = {
    role: 'ai',
    content: '',
    timestamp: new Date(),
    exercise: exercise || null,
    userAnswer: null,
    showAnswer: false,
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
    const exercise = result?.data?.exercise || null

    isRequesting.value = false
    await streamAssistantMessage(answer, exercise, requestId)
    emit('response', result?.data || {})
  } catch (_error) {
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
    timestamp: new Date(),
    exercise: null,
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

watch(enableSpeech, (value) => {
  localStorage.setItem(STORAGE_KEYS.enableSpeech, String(value))
  if (!value) {
    synthesisService?.stop()
  }
})

watch(autoStartRecognition, (value) => {
  localStorage.setItem(STORAGE_KEYS.autoListen, String(value))
})

watch(panelWidth, (value) => {
  localStorage.setItem(STORAGE_KEYS.panelWidth, String(value))
})

watch(() => messages.value.length, () => {
  void scrollToBottom()
})

onMounted(() => {
  setupVoiceServices()
  void scrollToBottom()
})

onBeforeUnmount(() => {
  hasUnmounted = true
  stopResponse({ appendInterruptedTag: false, suppressAutoRecognition: true })
  recognitionService?.abort()
  synthesisService?.stop()
})

defineExpose({
  addSystemMessage
})
</script>

<style scoped>
.collapsible-ai-chat {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #ffffff;
  border-radius: 8px;
  border: 1px solid #e4e7ed;
  overflow: hidden;
  transition: all 0.3s;
}

.collapsed-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  width: 48px;
  height: 100%;
  background: linear-gradient(135deg, #1a5eb2 0%, #2e7de8 100%);
  color: #ffffff;
  cursor: pointer;
  border-radius: 8px;
  transition: all 0.3s;
}

.collapsed-btn:hover {
  transform: scale(1.05);
}

.btn-text {
  font-size: 12px;
  font-weight: 600;
}

.chat-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 16px;
  border-bottom: 1px solid #e4e7ed;
  background: linear-gradient(135deg, #1a5eb2 0%, #2e7de8 100%);
  color: #ffffff;
}

.header-main {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.chat-icon {
  font-size: 20px;
}

.chat-title {
  font-weight: 600;
  font-size: 15px;
}

.header-center {
  flex: 1;
  display: flex;
  justify-content: center;
}

.status-tag {
  border: none;
}

.header-actions {
  display: flex;
  gap: 4px;
}

.header-actions .el-button {
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: #ffffff;
}

.header-actions .el-button:hover {
  background: rgba(255, 255, 255, 0.3);
}

.settings-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid #e4e7ed;
  background: #f5f7fa;
}

.setting-item {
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
  padding: 8px 16px;
  border-bottom: 1px solid #e4e7ed;
  background: #f0f7ff;
  color: #1a5eb2;
  font-size: 12px;
}

.chat-messages {
  flex: 1;
  padding: 12px;
  overflow-y: auto;
  background-color: #fafbfc;
}

.message-item {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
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
  padding: 8px 12px;
  border-radius: 12px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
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
  font-size: 13px;
  line-height: 1.5;
  word-break: break-word;
}

.message-text :deep(code) {
  background-color: rgba(255, 255, 255, 0.2);
  padding: 2px 4px;
  border-radius: 3px;
  font-family: 'Courier New', monospace;
}

.message-item.ai .message-text :deep(code) {
  background-color: #f0f7ff;
  color: #1a5eb2;
}

.message-time {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.8);
  margin-top: 4px;
}

.message-item.ai .message-time {
  color: #909399;
}

.streaming-cursor {
  display: inline-block;
  width: 2px;
  height: 14px;
  margin-left: 2px;
  background: currentColor;
  animation: blink 1s steps(1) infinite;
}

.typing {
  padding: 12px;
}

.typing-indicator {
  display: flex;
  gap: 4px;
}

.typing-indicator span {
  width: 6px;
  height: 6px;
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

.exercise-card {
  margin-top: 8px;
  border-radius: 6px;
}

.exercise-header {
  display: flex;
  align-items: center;
  gap: 4px;
  font-weight: 600;
  color: #e6a23c;
  font-size: 13px;
}

.exercise-content {
  padding: 4px 0;
}

.exercise-question {
  margin: 0 0 12px 0;
  font-size: 13px;
  color: #303133;
  line-height: 1.5;
}

.exercise-options :deep(.el-radio) {
  display: block;
  margin-bottom: 8px;
  padding: 6px 10px;
  border-radius: 4px;
  font-size: 13px;
}

.correct-option {
  background-color: #f0f9ff !important;
  border: 1px solid #67c23a;
  border-radius: 4px;
}

.wrong-option {
  background-color: #fef0f0 !important;
  border: 1px solid #f56c6c;
  border-radius: 4px;
}

.exercise-explanation {
  margin-bottom: 8px;
}

.exercise-actions {
  display: flex;
  justify-content: flex-end;
}

.chat-input-area {
  padding: 12px;
  border-top: 1px solid #e4e7ed;
  background-color: #ffffff;
}

.chat-input-area :deep(.el-textarea__inner) {
  border-radius: 6px;
  resize: none;
  font-size: 13px;
}

.input-actions {
  margin-top: 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.left-actions,
.right-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.voice-btn,
.stop-btn {
  font-size: 12px;
}

.chat-messages::-webkit-scrollbar {
  width: 4px;
}

.chat-messages::-webkit-scrollbar-thumb {
  background-color: #dcdfe6;
  border-radius: 2px;
}

.chat-messages::-webkit-scrollbar-thumb:hover {
  background-color: #c0c4cc;
}

@keyframes typing {
  0%, 60%, 100% {
    transform: translateY(0);
    background-color: #dcdfe6;
  }
  30% {
    transform: translateY(-6px);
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
