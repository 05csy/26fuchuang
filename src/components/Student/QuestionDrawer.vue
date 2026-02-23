<template>
  <el-drawer
    v-model="drawerVisible"
    direction="rtl"
    size="45%"
    :with-header="false"
    class="question-drawer"
  >
    <div class="question-panel">
      <div class="panel-header">
        <div class="header-left">
          <el-icon class="header-icon" :size="24"><ChatDotRound /></el-icon>
          <div class="header-title">
            <h3>AI 提问助手</h3>
            <p class="header-hint">可直接语音提问，视频学习不中断思路</p>
          </div>
        </div>
        <div class="header-right">
          <el-tag :type="statusType" effect="dark" size="small">{{ statusText }}</el-tag>
          <el-popover placement="bottom-end" trigger="click" :width="220">
            <template #reference>
              <el-button circle>
                <el-icon><Setting /></el-icon>
              </el-button>
            </template>
            <div class="voice-settings">
              <div class="setting-row">
                <span>语音播报</span>
                <el-switch v-model="enableSpeech" />
              </div>
              <div class="setting-row">
                <span>自动续听</span>
                <el-switch v-model="autoStartRecognition" />
              </div>
            </div>
          </el-popover>
          <el-button :icon="Close" circle @click="handleClose" />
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
            <el-icon v-if="qa.role === 'ai'" :size="20"><MagicStick /></el-icon>
            <el-icon v-else :size="20"><User /></el-icon>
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
            <el-icon :size="20"><MagicStick /></el-icon>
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
          :rows="3"
          placeholder="输入你的问题，或点击语音提问..."
          :disabled="isRequesting"
        />
        <div class="input-actions">
          <div class="left-actions">
            <el-button
              :type="isListening ? 'danger' : 'primary'"
              plain
              :icon="Microphone"
              @click="toggleVoiceRecognition"
            >
              {{ isListening ? '停止聆听' : '语音提问' }}
            </el-button>
            <el-button
              v-if="canStopResponse"
              type="warning"
              plain
              :icon="VideoPause"
              @click="stopResponse()"
            >
              中断
            </el-button>
          </div>
          <el-button
            type="primary"
            :loading="isRequesting"
            :disabled="!inputQuestion.trim()"
            @click="sendQuestion"
          >
            发送提问
          </el-button>
        </div>
        <div v-if="!isBrowserSupported" class="voice-warning">
          当前浏览器不完全支持语音输入/播报，仍可使用文字提问。
        </div>
      </div>
    </div>
  </el-drawer>
</template>

<script setup>
import { ref, watch, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import {
  ChatDotRound,
  Close,
  MagicStick,
  User,
  InfoFilled,
  Microphone,
  Setting,
  VideoPause
} from '@element-plus/icons-vue'
import { askAiQuestion } from '@/api'
import { SpeechRecognitionService, SpeechSynthesisService } from '@/services/voice'

const STREAM_INTERVAL_MS = 24
const STREAM_CHUNK_SIZE = 2
const DUPLICATE_TRANSCRIPT_WINDOW_MS = 1500
const ERROR_DEDUP_WINDOW_MS = 3000

const STORAGE_KEYS = {
  enableSpeech: 'student_ai_enable_speech',
  autoListen: 'student_ai_auto_listen'
}

const WELCOME_MESSAGE = '你好，我是学生端 AI 助手。你可以语音提问，也可以直接文字输入。'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  currentContext: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['update:modelValue'])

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

const drawerVisible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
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
  if (isSpeaking.value) return '语音播报中'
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

        addAiMessage(`语音识别失败：${normalizedError}。你也可以使用文字提问。`)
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

function handleClose() {
  drawerVisible.value = false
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

watch(() => qaList.value.length, () => {
  void scrollToBottom()
})

watch(drawerVisible, (visible) => {
  if (!visible) {
    stopResponse({ appendInterruptedTag: false, suppressAutoRecognition: true })
    recognitionService?.abort()
    interimText.value = ''
    isListening.value = false
  } else {
    void scrollToBottom()
  }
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
.question-drawer :deep(.el-drawer__body) {
  padding: 0;
  display: flex;
  flex-direction: column;
}

.question-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #ffffff;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 20px;
  border-bottom: 1px solid #e4e7ed;
  background: linear-gradient(135deg, #1a5eb2 0%, #2e7de8 100%);
  color: #ffffff;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-title h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.header-hint {
  margin: 4px 0 0 0;
  font-size: 12px;
  opacity: 0.9;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 8px;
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
  color: #303133;
  font-size: 14px;
}

.interim-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  border-bottom: 1px solid #e4e7ed;
  background: #f0f7ff;
  color: #1a5eb2;
  font-size: 13px;
}

.qa-history {
  flex: 1;
  padding: 16px 20px;
  overflow-y: auto;
  background-color: #fafbfc;
}

.qa-item {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.qa-item.user {
  flex-direction: row-reverse;
}

.qa-avatar {
  width: 36px;
  height: 36px;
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
  max-width: 75%;
}

.qa-bubble {
  background: #ffffff;
  padding: 12px 16px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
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
  font-size: 14px;
  line-height: 1.6;
  word-break: break-word;
}

.streaming-cursor {
  width: 2px;
  height: 16px;
  margin-top: 6px;
  background: #1a5eb2;
  animation: blink 1s steps(1) infinite;
}

.typing {
  padding: 16px 20px;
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

.context-hint {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: #f0f7ff;
  border-top: 1px solid #e4e7ed;
  border-bottom: 1px solid #e4e7ed;
  font-size: 13px;
  color: #606266;
}

.context-hint .el-icon {
  color: #1a5eb2;
}

.input-area {
  padding: 16px 20px;
  border-top: 1px solid #e4e7ed;
  background-color: #ffffff;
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
  gap: 12px;
}

.left-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.voice-warning {
  margin-top: 10px;
  font-size: 12px;
  color: #909399;
  line-height: 1.4;
}

.qa-history::-webkit-scrollbar {
  width: 6px;
}

.qa-history::-webkit-scrollbar-thumb {
  background-color: #dcdfe6;
  border-radius: 3px;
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

