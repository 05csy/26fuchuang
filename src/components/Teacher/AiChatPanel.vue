<template>
  <div class="ai-chat-panel">
    <div class="chat-header">
      <div class="header-main">
        <el-icon class="chat-icon"><ChatDotRound /></el-icon>
        <span class="chat-title">AI 助手</span>
      </div>
      <div class="header-status">
        <el-tag :type="statusType" size="small" effect="dark" class="status-tag">
          {{ statusText }}
        </el-tag>
        <el-popover placement="bottom-end" trigger="click" :width="220">
          <template #reference>
            <el-button circle size="small" class="settings-btn">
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
      </div>
    </div>

    <div v-if="interimText" class="interim-bar">
      <el-icon><Microphone /></el-icon>
      <span>{{ interimText }}</span>
    </div>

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

    <div class="chat-input-area">
      <el-input
        v-model="inputMessage"
        type="textarea"
        :rows="2"
        placeholder="输入教学目标、课堂活动设计或教学问题..."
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
            @click="toggleVoiceRecognition"
          >
            {{ isListening ? '停止聆听' : '语音提问' }}
          </el-button>
          <el-button
            v-if="canStopResponse"
            class="stop-btn"
            type="warning"
            plain
            :icon="VideoPause"
            @click="stopResponse()"
          >
            中断
          </el-button>
        </div>
        <div class="right-actions">
          <span class="input-hint">Ctrl + Enter 发送</span>
          <el-button
            type="primary"
            :icon="Promotion"
            :loading="isRequesting"
            :disabled="!inputMessage.trim()"
            @click="sendMessage"
          >
            发送
          </el-button>
        </div>
      </div>
      <div v-if="!isBrowserSupported" class="voice-warning">
        当前浏览器不完全支持语音输入/播报，仍可使用文字问答。
      </div>
    </div>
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
  VideoPause
} from '@element-plus/icons-vue'
import { askAiQuestion } from '@/api'
import { SpeechRecognitionService, SpeechSynthesisService } from '@/services/voice'

const STREAM_INTERVAL_MS = 24
const STREAM_CHUNK_SIZE = 2
const DUPLICATE_TRANSCRIPT_WINDOW_MS = 1500
const ERROR_DEDUP_WINDOW_MS = 3000

const STORAGE_KEYS = {
  enableSpeech: 'teacher_ai_enable_speech',
  autoListen: 'teacher_ai_auto_listen'
}

const WELCOME_MESSAGE = '你好，我是教师端 AI 助手。你可以直接语音提问，也可以继续文字输入。'

const props = defineProps({
  context: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['response'])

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

function clearMessages() {
  stopResponse({ appendInterruptedTag: false, suppressAutoRecognition: true })
  messages.value = [
    {
      role: 'ai',
      content: WELCOME_MESSAGE,
      timestamp: new Date(),
      exercise: null,
      isStreaming: false
    }
  ]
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

        addSystemMessage(`语音识别失败：${normalizedError}。你可以继续使用文字输入。`)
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
  addSystemMessage,
  clearMessages
})
</script>

<style scoped>
.ai-chat-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #ffffff;
  border-radius: 8px;
  border: 1px solid #e4e7ed;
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
  border-radius: 8px 8px 0 0;
}

.header-main {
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

.header-status {
  display: flex;
  align-items: center;
  gap: 8px;
}

.status-tag {
  border: none;
}

.settings-btn {
  border: none;
  color: #1a5eb2;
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
  border-bottom: 1px solid #e4e7ed;
  background: #f0f7ff;
  color: #1a5eb2;
  font-size: 13px;
}

.chat-messages {
  flex: 1;
  padding: 16px;
  overflow-y: auto;
  background-color: #fafbfc;
}

.message-item {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.message-item.user {
  flex-direction: row-reverse;
}

.message-avatar {
  width: 36px;
  height: 36px;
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
  max-width: 75%;
}

.message-bubble {
  background: #ffffff;
  padding: 12px 16px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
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
  background-color: #f0f7ff;
  color: #1a5eb2;
  padding: 2px 6px;
  border-radius: 4px;
  font-family: 'Courier New', monospace;
}

.message-time {
  font-size: 12px;
  color: #909399;
  margin-top: 8px;
}

.message-item.user .message-time {
  color: rgba(255, 255, 255, 0.8);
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

.exercise-card {
  margin-top: 12px;
  border-radius: 8px;
}

.exercise-header {
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 600;
  color: #e6a23c;
}

.exercise-content {
  padding: 8px 0;
}

.exercise-question {
  margin: 0 0 16px 0;
  font-size: 14px;
  color: #303133;
  line-height: 1.6;
}

.exercise-options {
  margin-bottom: 16px;
}

.exercise-options :deep(.el-radio) {
  display: block;
  margin-bottom: 12px;
  padding: 8px 12px;
  border-radius: 6px;
  transition: background-color 0.2s;
}

.exercise-options :deep(.el-radio:hover) {
  background-color: #f0f7ff;
}

.correct-option {
  background-color: #f0f9ff !important;
  border: 1px solid #67c23a;
  border-radius: 6px;
}

.wrong-option {
  background-color: #fef0f0 !important;
  border: 1px solid #f56c6c;
  border-radius: 6px;
}

.exercise-explanation {
  margin-bottom: 12px;
}

.exercise-actions {
  display: flex;
  justify-content: flex-end;
}

.chat-input-area {
  padding: 12px 16px;
  border-top: 1px solid #e4e7ed;
  background-color: #ffffff;
  border-radius: 0 0 8px 8px;
}

.chat-input-area :deep(.el-textarea__inner) {
  border-radius: 8px;
  resize: none;
  font-size: 14px;
}

.input-actions {
  margin-top: 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.left-actions,
.right-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.voice-btn {
  min-width: 92px;
}

.stop-btn {
  min-width: 66px;
}

.input-hint {
  font-size: 12px;
  color: #909399;
}

.voice-warning {
  margin-top: 10px;
  font-size: 12px;
  color: #909399;
  line-height: 1.4;
}

.chat-messages::-webkit-scrollbar {
  width: 6px;
}

.chat-messages::-webkit-scrollbar-thumb {
  background-color: #dcdfe6;
  border-radius: 3px;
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

