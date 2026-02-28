<template>
  <div
    class="collapsible-question-drawer"
    :class="{ 'collapsed': isCollapsed, 'expanded': isExpanded }"
    :style="drawerStyle"
  >
    <!-- 收缩状态的按钮 -->
    <div v-if="isCollapsed" class="collapsed-btn" @click="toggleCollapse">
      <el-icon :size="24"><ChatDotRound /></el-icon>
      <span class="btn-text">AI</span>
    </div>

    <!-- 展开状态的面板 -->
    <template v-else>
      <div class="question-panel">
        <div class="panel-header">
          <div class="header-left">
            <el-icon class="header-icon" :size="20"><ChatDotRound /></el-icon>
            <div class="header-title">
              <h3>AI 提问助手</h3>
              <p class="header-hint">可直接语音提问</p>
            </div>
          </div>
          <div class="header-right">
            <el-tag :type="statusType" effect="dark" size="small">{{ statusText }}</el-tag>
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
                <el-icon><DArrowLeft /></el-icon>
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

        <div v-if="interimText" class="interim-bar">
          <el-icon><Microphone /></el-icon>
          <span>{{ interimText }}</span>
        </div>

        <div class="qa-history" ref="historyContainer">
          <div
            v-for="(qa, index) in qaList"
            :key="index"
            class="qa-item"
            :class="qa.role"
          >
            <div class="qa-avatar">
              <el-icon v-if="qa.role === 'ai'" :size="18"><MagicStick /></el-icon>
              <el-icon v-else :size="18"><User /></el-icon>
            </div>
            <div class="qa-content">
              <div class="qa-bubble">
                <div class="qa-text" v-html="formatMessage(qa.content)"></div>
                <div v-if="qa.isStreaming" class="streaming-cursor"></div>
              </div>
            </div>
          </div>

          <div v-if="isRequesting && !isStreamingResponse" class="qa-item ai">
            <div class="qa-avatar">
              <el-icon :size="18"><MagicStick /></el-icon>
            </div>
            <div class="qa-content">
              <div class="qa-bubble typing">
                <div class="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-if="currentContext" class="context-hint">
          <el-icon><InfoFilled /></el-icon>
          <span>当前播放：{{ currentContext }}</span>
        </div>

        <div class="input-area">
          <el-input
            v-model="inputQuestion"
            type="textarea"
            :rows="2"
            placeholder="输入你的问题，或点击语音提问..."
            :disabled="isRequesting"
          />
          <div class="input-actions">
            <div class="left-actions">
              <el-button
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
                type="warning"
                plain
                :icon="VideoPause"
                size="small"
                @click="stopResponse()"
              >
                中断
              </el-button>
            </div>
            <el-button
              type="primary"
              :loading="isRequesting"
              :disabled="!inputQuestion.trim()"
              size="small"
              @click="sendQuestion"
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
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import {
  ChatDotRound,
  Close,
  MagicStick,
  User,
  InfoFilled,
  Microphone,
  Setting,
  VideoPause,
  DArrowLeft,
  FullScreen
} from '@element-plus/icons-vue'
import { askAiQuestion } from '@/api'
import { SpeechRecognitionService, SpeechSynthesisService } from '@/services/voice'

const STREAM_INTERVAL_MS = 24
const STREAM_CHUNK_SIZE = 2
const DUPLICATE_TRANSCRIPT_WINDOW_MS = 1500
const ERROR_DEDUP_WINDOW_MS = 3000
const MIN_WIDTH = 280
const DEFAULT_WIDTH = 380

const STORAGE_KEYS = {
  enableSpeech: 'student_ai_enable_speech',
  autoListen: 'student_ai_auto_listen',
  drawerWidth: 'student_ai_drawer_width'
}

const WELCOME_MESSAGE = '你好，我是 AI 助手。你可以语音提问，也可以直接文字输入。'

const props = defineProps({
  currentContext: {
    type: String,
    default: ''
  }
})

const emit = defineEmits([])

const isCollapsed = ref(false)
const isExpanded = ref(false)
const showSettings = ref(false)
const drawerWidth = ref(readNumber(STORAGE_KEYS.drawerWidth, DEFAULT_WIDTH))

const inputQuestion = ref('')
const isRequesting = ref(false)
const isStreamingResponse = ref(false)
const isListening = ref(false)
const isSpeaking = ref(false)
const interimText = ref('')
const historyContainer = ref(null)
const currentStreamingMessageIndex = ref(-1)
const enableSpeech = ref(readBoolean(STORAGE_KEYS.enableSpeech, true))
const autoStartRecognition = ref(readBoolean(STORAGE_KEYS.autoListen, false))

const drawerStyle = computed(() => {
  if (isCollapsed.value) {
    return {}
  }
  return {
    width: isExpanded.value ? '100%' : `${drawerWidth.value}px`
  }
})

const qaList = ref([
  {
    role: 'ai',
    content: WELCOME_MESSAGE,
    isStreaming: false
  }
])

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
}

async function scrollToBottom() {
  await nextTick()
  if (historyContainer.value) {
    historyContainer.value.scrollTop = historyContainer.value.scrollHeight
  }
}

function addAiMessage(content) {
  qaList.value.push({
    role: 'ai',
    content,
    isStreaming: false
  })
  void scrollToBottom()
}

function toggleCollapse() {
  isCollapsed.value = !isCollapsed.value
}

function toggleExpand() {
  isExpanded.value = !isExpanded.value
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
          void sendQuestion(transcript)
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

        addAiMessage(`语音识别失败：${normalizedError}`)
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

async function streamAssistantMessage(content, requestId) {
  const message = {
    role: 'ai',
    content: '',
    isStreaming: true
  }

  const index = qaList.value.push(message) - 1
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

async function requestAiAnswer(question) {
  const requestId = activeRequestId + 1
  activeRequestId = requestId
  isRequesting.value = true

  try {
    const result = await askAiQuestion(question, props.currentContext)
    if (requestId !== activeRequestId) return

    const answer = result?.data?.answer || '抱歉，暂时没有可用回复。'
    isRequesting.value = false
    await streamAssistantMessage(answer, requestId)
  } catch (_error) {
    if (requestId !== activeRequestId) return
    isRequesting.value = false
    addAiMessage('处理请求时出现错误，请稍后重试。')
  } finally {
    if (requestId === activeRequestId && !isStreamingResponse.value) {
      isRequesting.value = false
    }
  }
}

async function sendQuestion(externalQuestion = '') {
  const question = normalizeTranscript(externalQuestion || inputQuestion.value)
  if (!question) return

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

  qaList.value.push({
    role: 'user',
    content: question,
    isStreaming: false
  })

  inputQuestion.value = ''
  await scrollToBottom()
  await requestAiAnswer(question)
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
      const streamMessage = qaList.value[currentStreamingMessageIndex.value]
      if (streamMessage) {
        if (appendInterruptedTag && streamMessage.content?.trim()) {
          streamMessage.content = `${streamMessage.content} [已中断]`
        } else if (!streamMessage.content?.trim()) {
          streamMessage.content = appendInterruptedTag ? '已中断当前回答。' : ''
        }
        streamMessage.isStreaming = false
      }

      if (streamMessage && !streamMessage.content?.trim()) {
        qaList.value.splice(currentStreamingMessageIndex.value, 1)
      }
      currentStreamingMessageIndex.value = -1
    }
  }

  synthesisService?.stop()
  void scrollToBottom()
}

function toggleVoiceRecognition() {
  if (!recognitionService) {
    addAiMessage('当前浏览器不支持语音识别，请使用 Chrome 或 Edge。')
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

watch(drawerWidth, (value) => {
  localStorage.setItem(STORAGE_KEYS.drawerWidth, String(value))
})

watch(() => qaList.value.length, () => {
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
</script>

<style scoped>
.collapsible-question-drawer {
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

.question-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 12px 16px;
  border-bottom: 1px solid #e4e7ed;
  background: linear-gradient(135deg, #1a5eb2 0%, #2e7de8 100%);
  color: #ffffff;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.header-title h3 {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
}

.header-hint {
  margin: 2px 0 0 0;
  font-size: 11px;
  opacity: 0.9;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 4px;
}

.header-right .el-button {
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: #ffffff;
  padding: 4px;
}

.header-right .el-button:hover {
  background: rgba(255, 255, 255, 0.3);
}

.header-right .el-tag {
  border: none;
}

.settings-panel {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 10px 16px;
  border-bottom: 1px solid #e4e7ed;
  background: #f5f7fa;
}

.setting-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  color: #303133;
}

.interim-bar {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border-bottom: 1px solid #e4e7ed;
  background: #f0f7ff;
  color: #1a5eb2;
  font-size: 12px;
}

.qa-history {
  flex: 1;
  padding: 12px;
  overflow-y: auto;
  background-color: #fafbfc;
}

.qa-item {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}

.qa-item.user {
  flex-direction: row-reverse;
}

.qa-avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.qa-item.ai .qa-avatar {
  background: linear-gradient(135deg, #1a5eb2 0%, #2e7de8 100%);
  color: #ffffff;
}

.qa-item.user .qa-avatar {
  background-color: #67c23a;
  color: #ffffff;
}

.qa-content {
  max-width: 80%;
}

.qa-bubble {
  background: #ffffff;
  padding: 8px 10px;
  border-radius: 10px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
}

.qa-item.ai .qa-bubble {
  border-top-left-radius: 4px;
}

.qa-item.user .qa-bubble {
  background: linear-gradient(135deg, #1a5eb2 0%, #2e7de8 100%);
  color: #ffffff;
  border-top-right-radius: 4px;
}

.qa-text {
  font-size: 13px;
  line-height: 1.5;
  word-break: break-word;
}

.streaming-cursor {
  display: inline-block;
  width: 2px;
  height: 12px;
  margin-left: 2px;
  background: currentColor;
  animation: blink 1s steps(1) infinite;
}

.typing {
  padding: 10px;
}

.typing-indicator {
  display: flex;
  gap: 3px;
}

.typing-indicator span {
  width: 5px;
  height: 5px;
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

.context-hint {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  background: #f0f7ff;
  border-top: 1px solid #e4e7ed;
  border-bottom: 1px solid #e4e7ed;
  font-size: 12px;
  color: #606266;
}

.context-hint .el-icon {
  color: #1a5eb2;
}

.input-area {
  padding: 12px;
  border-top: 1px solid #e4e7ed;
  background-color: #ffffff;
}

.input-area :deep(.el-textarea__inner) {
  border-radius: 6px;
  resize: none;
  font-size: 13px;
}

.input-actions {
  margin-top: 8px;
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

.qa-history::-webkit-scrollbar {
  width: 4px;
}

.qa-history::-webkit-scrollbar-thumb {
  background-color: #dcdfe6;
  border-radius: 2px;
}

.qa-history::-webkit-scrollbar-thumb:hover {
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
