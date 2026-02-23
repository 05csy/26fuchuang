/**
 * Voice synthesis service based on the browser SpeechSynthesis API.
 * Reads assistant text aloud.
 */
export class SpeechSynthesisService {
  constructor() {
    this.synthesis = window.speechSynthesis
    this.currentUtterance = null
    this.isSpeaking = false
    this.isPaused = false
    this.onStartCallback = null
    this.onEndCallback = null
    this.voice = null
    this.rate = 1
    this.pitch = 1
    this.volume = 1

    this.loadVoices()
  }

  loadVoices() {
    const load = () => {
      const voices = this.synthesis.getVoices()
      this.voice = voices.find((item) => item.lang?.includes('zh')) || voices[0] || null
    }

    load()

    if (this.synthesis.onvoiceschanged !== undefined) {
      this.synthesis.onvoiceschanged = load
    }
  }

  speak(text) {
    if (!this.synthesis) return
    const normalized = (text || '').trim()
    if (!normalized) return

    this.stop()

    this.currentUtterance = new SpeechSynthesisUtterance(normalized)
    if (this.voice) {
      this.currentUtterance.voice = this.voice
    }

    this.currentUtterance.lang = 'zh-CN'
    this.currentUtterance.rate = this.rate
    this.currentUtterance.pitch = this.pitch
    this.currentUtterance.volume = this.volume

    this.currentUtterance.onstart = () => {
      this.isSpeaking = true
      this.isPaused = false
      this.onStartCallback?.()
    }

    this.currentUtterance.onend = () => {
      this.isSpeaking = false
      this.isPaused = false
      this.currentUtterance = null
      this.onEndCallback?.()
    }

    this.currentUtterance.onerror = () => {
      this.isSpeaking = false
      this.isPaused = false
      this.currentUtterance = null
    }

    this.synthesis.speak(this.currentUtterance)
  }

  stop() {
    if (!this.synthesis) return
    if (this.synthesis.speaking || this.synthesis.pending || this.currentUtterance) {
      this.synthesis.cancel()
      this.isSpeaking = false
      this.isPaused = false
      this.currentUtterance = null
    }
  }

  pause() {
    if (this.synthesis && this.isSpeaking && !this.isPaused) {
      this.synthesis.pause()
      this.isPaused = true
    }
  }

  resume() {
    if (this.synthesis && this.isPaused) {
      this.synthesis.resume()
      this.isPaused = false
    }
  }

  onStart(callback) {
    this.onStartCallback = callback
    return this
  }

  onEnd(callback) {
    this.onEndCallback = callback
    return this
  }

  setRate(rate) {
    if (rate >= 0.1 && rate <= 10) {
      this.rate = rate
    }
  }

  setPitch(pitch) {
    if (pitch >= 0 && pitch <= 2) {
      this.pitch = pitch
    }
  }

  setVolume(volume) {
    if (volume >= 0 && volume <= 1) {
      this.volume = volume
    }
  }

  setVoice(voice) {
    this.voice = voice || null
  }

  getVoices() {
    return this.synthesis?.getVoices() || []
  }

  isActive() {
    return this.isSpeaking
  }

  isPausedState() {
    return this.isPaused
  }

  static isSupported() {
    return 'speechSynthesis' in window
  }
}

