<template>
  <div class="video-player-container">
    <div class="player-wrapper">
      <video
        ref="videoRef"
        class="video-element"
        :poster="poster"
        @timeupdate="handleTimeUpdate"
        @loadedmetadata="handleLoadedMetadata"
        @play="isPlaying = true"
        @pause="isPlaying = false"
        @ended="handleEnded"
      >
        <source :src="videoUrl" type="video/mp4">
        您的浏览器不支持视频播放。
      </video>

      <!-- 自定义控制栏 -->
      <div class="player-controls" :class="{ show: showControls }">
        <!-- 进度条 -->
        <div class="progress-bar-container">
          <div class="progress-bar" ref="progressBarRef" @click="handleProgressClick">
            <!-- 缓冲进度 -->
            <div class="progress-buffered" :style="{ width: bufferedPercent + '%' }"></div>
            <!-- 播放进度 -->
            <div class="progress-played" :style="{ width: playedPercent + '%' }">
              <div class="progress-thumb"></div>
            </div>
            <!-- 章节标记 -->
            <div
              v-for="(chapter, index) in chapters"
              :key="index"
              class="chapter-marker"
              :style="{ left: (chapter.startTime / duration) * 100 + '%' }"
              :title="chapter.title"
              @click.stop="handleChapterClick(chapter)"
            >
              <div class="chapter-dot"></div>
              <div class="chapter-tooltip">{{ chapter.title }}</div>
            </div>
          </div>
          <!-- 时间显示 -->
          <div class="time-display">
            <span>{{ formatTime(currentTime) }}</span>
            <span>/</span>
            <span>{{ formatTime(duration) }}</span>
          </div>
        </div>

        <!-- 控制按钮 -->
        <div class="controls-row">
          <div class="controls-left">
            <el-button
              :icon="isPlaying ? VideoPause : VideoPlay"
              circle
              @click="togglePlay"
            />
            <el-button
              :icon="RefreshLeft"
              circle
              @click="handleReplay"
            />
            <el-select
              v-model="playbackRate"
              style="width: 80px"
              @change="handlePlaybackRateChange"
            >
              <el-option label="0.5x" :value="0.5" />
              <el-option label="0.75x" :value="0.75" />
              <el-option label="1.0x" :value="1" />
              <el-option label="1.25x" :value="1.25" />
              <el-option label="1.5x" :value="1.5" />
              <el-option label="2.0x" :value="2" />
            </el-select>
            <el-slider
              v-model="volume"
              style="width: 100px"
              :show-tooltip="false"
              @change="handleVolumeChange"
            />
          </div>

          <div class="controls-right">
            <el-dropdown @command="handleQualityChange">
              <el-button :icon="Setting" circle />
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="1080">1080P</el-dropdown-item>
                  <el-dropdown-item command="720">720P</el-dropdown-item>
                  <el-dropdown-item command="480">480P</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
            <el-button
              :icon="isFullscreen ? FullScreen :FullScreen"
              circle
              @click="toggleFullscreen"
            />
          </div>
        </div>
      </div>

      <!-- 章节信息浮层 -->
      <div v-if="currentChapter" class="chapter-overlay">
        <el-tag type="primary" size="large">{{ currentChapter.title }}</el-tag>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import {
  VideoPlay,
  VideoPause,
  RefreshLeft,
  Setting,
  FullScreen
} from '@element-plus/icons-vue'

const props = defineProps({
  videoUrl: {
    type: String,
    default: ''
  },
  poster: {
    type: String,
    default: ''
  },
  chapters: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['chapterChange', 'ended'])

const videoRef = ref(null)
const progressBarRef = ref(null)

const isPlaying = ref(false)
const currentTime = ref(0)
const duration = ref(0)
const buffered = ref(0)
const volume = ref(80)
const playbackRate = ref(1)
const showControls = ref(true)
const isFullscreen = ref(false)
let controlsTimeout = null
let pausePromise = null

// 计算属性
const playedPercent = computed(() => {
  return duration.value > 0 ? (currentTime.value / duration.value) * 100 : 0
})

const bufferedPercent = computed(() => {
  return duration.value > 0 ? (buffered.value / duration.value) * 100 : 0
})

const currentChapter = computed(() => {
  if (!props.chapters.length) return null
  return props.chapters.find(chapter =>
    currentTime.value >= chapter.startTime && currentTime.value < chapter.endTime
  )
})

// 格式化时间
const formatTime = (seconds) => {
  if (!seconds || !isFinite(seconds)) return '00:00'
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = Math.floor(seconds % 60)

  if (h > 0) {
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}

// 播放/暂停
const togglePlay = () => {
  if (!videoRef.value) return
  if (isPlaying.value) {
    safePause()
  } else {
    safePlay()
  }
}

// 安全暂停
const safePause = async () => {
  if (!videoRef.value) return

  // 如果已经在暂停状态，直接返回
  if (videoRef.value.paused) return

  try {
    // 取消之前的播放Promise
    if (pausePromise) {
      pausePromise = null
    }
    await videoRef.value.pause()
  } catch (error) {
    // 忽略 "interrupted" 错误，这是正常行为
    if (!error.message?.includes('interrupted')) {
      console.warn('Pause error:', error)
    }
  }
}

// 安全播放
const safePlay = async () => {
  if (!videoRef.value) return

  // 如果已经在播放状态，直接返回
  if (!videoRef.value.paused) return

  try {
    pausePromise = videoRef.value.play()
    await pausePromise
  } catch (error) {
    console.warn('Play error:', error)
  } finally {
    pausePromise = null
  }
}

// 重播
const handleReplay = () => {
  if (!videoRef.value) return
  videoRef.value.currentTime = 0
  safePlay()
}

// 进度条点击
const handleProgressClick = (e) => {
  if (!progressBarRef.value || !videoRef.value) return
  const rect = progressBarRef.value.getBoundingClientRect()
  const percent = (e.clientX - rect.left) / rect.width
  videoRef.value.currentTime = percent * duration.value
}

// 章节点击
const handleChapterClick = (chapter) => {
  if (!videoRef.value) return
  videoRef.value.currentTime = chapter.startTime
  safePlay()
}

// 倍速切换
const handlePlaybackRateChange = (rate) => {
  if (!videoRef.value) return
  videoRef.value.playbackRate = rate
}

// 音量调节
const handleVolumeChange = (val) => {
  if (!videoRef.value) return
  videoRef.value.volume = val / 100
}

// 清晰度切换（模拟）
const handleQualityChange = (quality) => {
  console.log('Quality changed to:', quality)
}

// 全屏切换
const toggleFullscreen = () => {
  const container = videoRef.value?.parentElement
  if (!container) return

  if (!isFullscreen.value) {
    if (container.requestFullscreen) {
      container.requestFullscreen()
    } else if (container.webkitRequestFullscreen) {
      container.webkitRequestFullscreen()
    }
  } else {
    if (document.exitFullscreen) {
      document.exitFullscreen()
    } else if (document.webkitExitFullscreen) {
      document.webkitExitFullscreen()
    }
  }
}

// 监听全屏变化
const handleFullscreenChange = () => {
  isFullscreen.value = !!(
    document.fullscreenElement ||
    document.webkitFullscreenElement
  )
}

// 时间更新
const handleTimeUpdate = () => {
  if (!videoRef.value) return
  currentTime.value = videoRef.value.currentTime
  buffered.value = videoRef.value.buffered.length > 0
    ? videoRef.value.buffered.end(videoRef.value.buffered.length - 1)
    : 0

  // 检测章节变化
  const newChapter = currentChapter.value
  if (newChapter) {
    emit('chapterChange', newChapter)
  }
}

// 元数据加载完成
const handleLoadedMetadata = () => {
  if (!videoRef.value) return
  duration.value = videoRef.value.duration
  videoRef.value.volume = volume.value / 100
}

// 播放结束
const handleEnded = () => {
  isPlaying.value = false
  emit('ended')
}

// 显示/隐藏控制栏
const handleMouseMove = () => {
  showControls.value = true
  if (controlsTimeout) {
    clearTimeout(controlsTimeout)
  }
  controlsTimeout = setTimeout(() => {
    if (isPlaying.value) {
      showControls.value = false
    }
  }, 3000)
}

// 键盘控制
const handleKeyDown = (e) => {
  if (!videoRef.value) return

  switch (e.code) {
    case 'Space':
      e.preventDefault()
      togglePlay()
      break
    case 'ArrowLeft':
      videoRef.value.currentTime = Math.max(0, videoRef.value.currentTime - 5)
      break
    case 'ArrowRight':
      videoRef.value.currentTime = Math.min(duration.value, videoRef.value.currentTime + 5)
      break
    case 'ArrowUp':
      volume.value = Math.min(100, volume.value + 10)
      videoRef.value.volume = volume.value / 100
      break
    case 'ArrowDown':
      volume.value = Math.max(0, volume.value - 10)
      videoRef.value.volume = volume.value / 100
      break
  }
}

onMounted(() => {
  document.addEventListener('fullscreenchange', handleFullscreenChange)
  document.addEventListener('webkitfullscreenchange', handleFullscreenChange)
  document.addEventListener('keydown', handleKeyDown)
})

onUnmounted(() => {
  document.removeEventListener('fullscreenchange', handleFullscreenChange)
  document.removeEventListener('webkitfullscreenchange', handleFullscreenChange)
  document.removeEventListener('keydown', handleKeyDown)
  if (controlsTimeout) {
    clearTimeout(controlsTimeout)
  }
})

// 暴露方法
defineExpose({
  play: safePlay,
  pause: safePause,
  seek: (time) => { if (videoRef.value) videoRef.value.currentTime = time }
})
</script>

<style scoped>
.video-player-container {
  width: 100%;
  background: #000000;
  border-radius: 8px;
  overflow: hidden;
}

.player-wrapper {
  position: relative;
  width: 100%;
  padding-top: 56.25%; /* 16:9 比例 */
}

.video-element {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

/* 控制栏 */
.player-controls {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.8));
  padding: 20px;
  opacity: 1;
  transition: opacity 0.3s;
}

.player-controls:not(.show) {
  opacity: 0;
}

.player-controls:hover {
  opacity: 1;
}

/* 进度条 */
.progress-bar-container {
  margin-bottom: 12px;
}

.progress-bar {
  position: relative;
  height: 6px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 3px;
  cursor: pointer;
  margin-bottom: 8px;
}

.progress-buffered {
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
  background: rgba(255, 255, 255, 0.4);
  border-radius: 3px;
  transition: width 0.1s;
}

.progress-played {
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
  background: #1A5EB2;
  border-radius: 3px;
  transition: width 0.1s;
}

.progress-thumb {
  position: absolute;
  right: -6px;
  top: 50%;
  transform: translateY(-50%);
  width: 12px;
  height: 12px;
  background: #FFFFFF;
  border-radius: 50%;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.progress-bar:hover .progress-thumb {
  transform: translateY(-50%) scale(1.2);
}

/* 章节标记 */
.chapter-marker {
  position: absolute;
  top: 50%;
  transform: translate(-50%, -50%);
  z-index: 10;
}

.chapter-dot {
  width: 12px;
  height: 12px;
  background: #E6A23C;
  border: 2px solid #FFFFFF;
  border-radius: 50%;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
  transition: transform 0.2s;
}

.chapter-marker:hover .chapter-dot {
  transform: scale(1.3);
}

.chapter-tooltip {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(0, 0, 0, 0.8);
  color: #FFFFFF;
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 12px;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s;
}

.chapter-marker:hover .chapter-tooltip {
  opacity: 1;
}

/* 时间显示 */
.time-display {
  display: flex;
  gap: 8px;
  color: #FFFFFF;
  font-size: 13px;
  font-weight: 500;
}

/* 控制按钮行 */
.controls-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.controls-left,
.controls-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.controls-left :deep(.el-button),
.controls-right :deep(.el-button) {
  background: rgba(255, 255, 255, 0.1);
  border: none;
  color: #FFFFFF;
}

.controls-left :deep(.el-button:hover),
.controls-right :deep(.el-button:hover) {
  background: rgba(255, 255, 255, 0.2);
}

.controls-left :deep(.el-select),
.controls-left :deep(.el-slider) {
  --el-select-bg-color: rgba(255, 255, 255, 0.1);
  --el-select-border-color: transparent;
  --el-select-color: #FFFFFF;
}

.controls-left :deep(.el-select .el-input__wrapper) {
  background: rgba(255, 255, 255, 0.1);
  border: none;
  box-shadow: none;
}

.controls-left :deep(.el-select .el-input__inner) {
  color: #FFFFFF;
}

/* 章节信息浮层 */
.chapter-overlay {
  position: absolute;
  top: 20px;
  left: 20px;
  z-index: 20;
}
</style>
