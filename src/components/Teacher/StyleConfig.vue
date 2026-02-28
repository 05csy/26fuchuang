<template>
  <div class="style-config-container">
    <div class="config-header">
      <h3>智课形式配置</h3>
      <p class="subtitle">选择您喜欢的视频风格，AI 将按照您的配置生成智课视频</p>
    </div>

    <div class="config-content">
      <el-form :model="localConfig" label-width="100px" class="config-form">
        <!-- 语速选择 -->
        <el-form-item label="语速">
          <el-card class="option-card-group" shadow="never">
            <div class="option-cards">
              <div
                v-for="option in speedOptions"
                :key="option.value"
                class="option-card"
                :class="{ active: localConfig.speed === option.value }"
                @click="localConfig.speed = option.value"
              >
                <el-icon class="option-icon">
                  <component :is="option.icon" />
                </el-icon>
                <div class="option-label">{{ option.label }}</div>
                <div class="option-desc">{{ option.desc }}</div>
              </div>
            </div>
          </el-card>
        </el-form-item>

        <!-- 语调选择 -->
        <el-form-item label="语调">
          <el-card class="option-card-group" shadow="never">
            <div class="option-cards">
              <div
                v-for="option in toneOptions"
                :key="option.value"
                class="option-card"
                :class="{ active: localConfig.tone === option.value }"
                @click="localConfig.tone = option.value"
              >
                <el-icon class="option-icon">
                  <component :is="option.icon" />
                </el-icon>
                <div class="option-label">{{ option.label }}</div>
                <div class="option-desc">{{ option.desc }}</div>
              </div>
            </div>
          </el-card>
        </el-form-item>

        <!-- 声音选择 -->
        <el-form-item label="声音">
          <el-card class="option-card-group" shadow="never">
            <div class="option-cards">
              <div
                v-for="option in voiceOptions"
                :key="option.value"
                class="option-card voice-card"
                :class="{ active: localConfig.voice === option.value }"
                @click="localConfig.voice = option.value"
              >
                <el-icon class="voice-icon" :size="32">
                  <component :is="option.icon" />
                </el-icon>
                <div class="option-label">{{ option.label }}</div>
                <div class="option-desc">{{ option.desc }}</div>
                <el-button
                  type="primary"
                  size="small"
                  plain
                  :icon="VideoPlay"
                  class="preview-voice-btn"
                >
                  试听
                </el-button>
              </div>
            </div>
          </el-card>
        </el-form-item>

        <!-- 模板选择 -->
        <el-form-item label="视频模板">
          <el-card class="template-card-group" shadow="never">
            <div class="template-cards">
              <div
                v-for="template in templateOptions"
                :key="template.value"
                class="template-card"
                :class="{ active: localConfig.template === template.value }"
                @click="localConfig.template = template.value"
              >
                <div class="template-preview">
                  <el-image
                    :src="template.preview"
                    fit="cover"
                    class="template-image"
                  >
                    <template #error>
                      <div class="image-slot">
                        <el-icon :size="40"><Picture /></el-icon>
                      </div>
                    </template>
                  </el-image>
                  <div v-if="localConfig.template === template.value" class="template-check">
                    <el-icon :size="24" color="#FFFFFF"><Check /></el-icon>
                  </div>
                </div>
                <div class="template-info">
                  <div class="template-name">{{ template.name }}</div>
                  <div class="template-desc">{{ template.desc }}</div>
                </div>
              </div>
            </div>
          </el-card>
        </el-form-item>
      </el-form>
    </div>

    <div class="config-footer">
      <el-button size="large" @click="handleReset">重置</el-button>
      <el-button type="primary" size="large" @click="handleConfirm" :loading="loading">
        下一步，生成预览
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, watch } from 'vue'
import {
  Timer,
  Clock,
  TrendCharts,
  UserFilled,
  Sunny,
  Trophy,
  Male,
  Female,
  PriceTag,
  VideoPlay,
  Picture,
  Check
} from '@element-plus/icons-vue'

const props = defineProps({
  config: {
    type: Object,
    default: () => ({
      speed: 'standard',
      tone: 'formal',
      voice: 'male',
      template: 'default'
    })
  },
  loading: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['change', 'confirm'])

// 本地配置
const localConfig = reactive({ ...props.config })

// 语速选项
const speedOptions = [
  {
    value: 'slow',
    label: '慢速',
    desc: '适合复杂概念讲解',
    icon: Timer
  },
  {
    value: 'standard',
    label: '标准',
    desc: '正常教学语速',
    icon: Clock
  },
  {
    value: 'fast',
    label: '快速',
    desc: '适合复习回顾',
    icon: TrendCharts
  }
]

// 语调选项
const toneOptions = [
  {
    value: 'formal',
    label: '正式',
    desc: '严肃专业的教学风格',
    icon: UserFilled
  },
  {
    value: 'friendly',
    label: '亲切',
    desc: '轻松友好的学习氛围',
    icon: Sunny
  },
  {
    value: 'passionate',
    label: '激昂',
    desc: '富有感染力的表达',
    icon: Trophy
  }
]

// 声音选项
const voiceOptions = [
  {
    value: 'male',
    label: '男声',
    desc: '沉稳有力的男教师声音',
    icon: Male
  },
  {
    value: 'female',
    label: '女声',
    desc: '温柔清晰的女教师声音',
    icon: Female
  },
  {
    value: 'child',
    label: '童声',
    desc: '活泼可爱的儿童配音',
    icon: PriceTag
  }
]

// 模板选项
const templateOptions = [
  {
    value: 'default',
    name: '经典教学',
    desc: '简洁大方的教学风格',
    preview: 'https://via.placeholder.com/300x200/1A5EB2/FFFFFF?text=Default'
  },
  {
    value: 'modern',
    name: '现代科技',
    desc: '科技感十足的视觉效果',
    preview: 'https://via.placeholder.com/300x200/67C23A/FFFFFF?text=Modern'
  },
  {
    value: 'minimal',
    name: '简约清新',
    desc: '清爽简约的设计风格',
    preview: 'https://via.placeholder.com/300x200/E6A23C/FFFFFF?text=Minimal'
  },
  {
    value: 'cartoon',
    name: '卡通趣味',
    desc: '生动有趣的卡通风格',
    preview: 'https://via.placeholder.com/300x200/F56C6C/FFFFFF?text=Cartoon'
  }
]

// 监听配置变化
watch(localConfig, (newVal) => {
  emit('change', newVal)
}, { deep: true })

// 重置配置
const handleReset = () => {
  Object.assign(localConfig, props.config)
}

// 确认配置
const handleConfirm = () => {
  emit('confirm', { ...localConfig })
}
</script>

<style scoped>
.style-config-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #FFFFFF;
  border-radius: 8px;
  overflow: hidden;
}

.config-header {
  padding: 24px 20px;
  border-bottom: 1px solid #E4E7ED;
  text-align: center;
}

.config-header h3 {
  margin: 0 0 8px 0;
  color: #1A5EB2;
  font-size: 20px;
  font-weight: 600;
}

.subtitle {
  margin: 0;
  color: #909399;
  font-size: 14px;
}

.config-content {
  flex: 1;
  padding: 24px 20px;
  overflow-y: auto;
}

.config-form {
  max-width: 900px;
  margin: 0 auto;
}

.config-form :deep(.el-form-item__label) {
  font-weight: 600;
  color: #303133;
  font-size: 15px;
}

/* 选项卡片组 */
.option-card-group,
.template-card-group {
  border-radius: 8px;
  border: 1px solid #E4E7ED;
}

.option-card-group :deep(.el-card__body),
.template-card-group :deep(.el-card__body) {
  padding: 16px;
}

.option-cards {
  display: flex;
  gap: 16px;
}

.option-card {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px 16px;
  border: 2px solid #E4E7ED;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
  text-align: center;
}

.option-card:hover {
  border-color: #1A5EB2;
  box-shadow: 0 2px 12px rgba(26, 94, 178, 0.15);
}

.option-card.active {
  border-color: #1A5EB2;
  background-color: #E8F4FF;
}

.option-icon {
  font-size: 28px;
  color: #909399;
  margin-bottom: 12px;
  transition: color 0.3s;
}

.option-card.active .option-icon {
  color: #1A5EB2;
}

.option-label {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 6px;
}

.option-desc {
  font-size: 13px;
  color: #909399;
  line-height: 1.4;
}

/* 声音卡片特殊样式 */
.voice-card {
  padding: 24px 16px;
}

.voice-icon {
  color: #C0C4CC;
  margin-bottom: 16px;
}

.voice-card.active .voice-icon {
  color: #1A5EB2;
}

.preview-voice-btn {
  margin-top: 12px;
}

/* 模板卡片 */
.template-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.template-card {
  border: 2px solid #E4E7ED;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s;
}

.template-card:hover {
  border-color: #1A5EB2;
  box-shadow: 0 2px 12px rgba(26, 94, 178, 0.15);
  transform: translateY(-2px);
}

.template-card.active {
  border-color: #1A5EB2;
}

.template-preview {
  position: relative;
  width: 100%;
  height: 140px;
  overflow: hidden;
}

.template-image {
  width: 100%;
  height: 100%;
}

.image-slot {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  background-color: #F5F7FA;
  color: #C0C4CC;
}

.template-check {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 32px;
  height: 32px;
  background-color: #67C23A;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.template-info {
  padding: 12px;
  text-align: center;
}

.template-name {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 4px;
}

.template-desc {
  font-size: 12px;
  color: #909399;
}

/* 底部操作栏 */
.config-footer {
  display: flex;
  justify-content: center;
  gap: 16px;
  padding: 20px;
  border-top: 1px solid #E4E7ED;
  background-color: #FAFBFC;
}

/* 自定义滚动条 */
.config-content::-webkit-scrollbar {
  width: 6px;
}

.config-content::-webkit-scrollbar-thumb {
  background-color: #DCDFE6;
  border-radius: 3px;
}

.config-content::-webkit-scrollbar-thumb:hover {
  background-color: #C0C4CC;
}
</style>
