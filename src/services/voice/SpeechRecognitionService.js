/**
 * Voice recognition service built on Web Speech API.
 * Converts user speech to text with interim + final results.
 */
export class SpeechRecognitionService {
  constructor(config = {}) {
    this.recognition = null
    this.isListening = false
    this.isStarting = false
    this.onResultCallback = null
    this.onErrorCallback = null
    this.onStartCallback = null
    this.onEndCallback = null
    this.config = {
      lang: config.lang || 'zh-CN',
      continuous: config.continuous ?? false,
      interimResults: config.interimResults ?? true,
      maxAlternatives: config.maxAlternatives || 1
    }

    this.initRecognition()
  }

  initRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      return
    }

    this.recognition = new SpeechRecognition()
    this.applyConfig()
    this.setupEventListeners()
  }

  applyConfig() {
    if (!this.recognition) return
    this.recognition.lang = this.config.lang
    this.recognition.continuous = this.config.continuous
    this.recognition.interimResults = this.config.interimResults
    this.recognition.maxAlternatives = this.config.maxAlternatives
  }

  buildErrorMessage(error) {
    switch (error) {
      case 'network':
        return 'network: 语音识别网络异常，请检查网络后重试'
      case 'not-allowed':
      case 'service-not-allowed':
        return 'not-allowed: 麦克风权限被拒绝，请在浏览器中允许麦克风访问'
      case 'audio-capture':
        return 'audio-capture: 未检测到可用麦克风设备'
      case 'no-speech':
        return 'no-speech: 没有检测到语音输入'
      case 'aborted':
        return null
      default:
        return error || '语音识别失败'
    }
  }

  setupEventListeners() {
    if (!this.recognition) return

    this.recognition.onresult = (event) => {
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i]
        const transcript = result?.[0]?.transcript || ''
        if (!transcript) continue
        this.onResultCallback?.({
          transcript,
          isFinal: result.isFinal,
          confidence: result?.[0]?.confidence ?? 0
        })
      }
    }

    this.recognition.onerror = (event) => {
      this.isStarting = false
      this.isListening = false
      const message = this.buildErrorMessage(event.error)
      if (message) {
        this.onErrorCallback?.(message)
      }
    }

    this.recognition.onstart = () => {
      this.isStarting = false
      this.isListening = true
      this.onStartCallback?.()
    }

    this.recognition.onend = () => {
      this.isStarting = false
      this.isListening = false
      this.onEndCallback?.()
    }
  }

  start() {
    if (!this.recognition) {
      this.onErrorCallback?.('当前浏览器不支持语音识别，请使用 Chrome / Edge')
      return
    }

    if (this.isListening || this.isStarting) {
      return
    }

    try {
      this.isStarting = true
      this.recognition.start()
    } catch (error) {
      this.isStarting = false
      if (error?.name === 'InvalidStateError') {
        return
      }
      this.onErrorCallback?.('启动语音识别失败，请稍后重试')
    }
  }

  stop() {
    if (!this.recognition || (!this.isListening && !this.isStarting)) {
      return
    }

    try {
      this.recognition.stop()
    } catch (_error) {
      // no-op
    }
  }

  abort() {
    if (!this.recognition) return
    try {
      this.recognition.abort()
    } catch (_error) {
      // no-op
    }
  }

  onResult(callback) {
    this.onResultCallback = callback
    return this
  }

  onError(callback) {
    this.onErrorCallback = callback
    return this
  }

  onStart(callback) {
    this.onStartCallback = callback
    return this
  }

  onEnd(callback) {
    this.onEndCallback = callback
    return this
  }

  updateConfig(config = {}) {
    this.config = { ...this.config, ...config }
    this.applyConfig()
  }

  isActive() {
    return this.isListening
  }

  static isSupported() {
    return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition)
  }
}

