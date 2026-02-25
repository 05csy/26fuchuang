<template>
  <el-dialog
    v-model="visible"
    title="选择节点类型"
    width="400px"
    @close="handleClose"
  >
    <div class="type-selector">
      <div
        v-for="type in typeOptions"
        :key="type.value"
        class="type-option"
        :class="{ 'selected': selectedType === type.value }"
        @click="selectType(type.value)"
      >
        <el-icon class="type-option-icon" :size="28">
          <component :is="type.icon" />
        </el-icon>
        <div class="type-option-info">
          <div class="type-option-label">{{ type.label }}</div>
          <div class="type-option-desc">{{ type.desc }}</div>
        </div>
        <el-icon v-if="selectedType === type.value" class="check-icon" :size="20">
          <Check />
        </el-icon>
      </div>
    </div>

    <template #footer>
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" @click="handleConfirm" :disabled="!selectedType">
        确定
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, watch } from 'vue'
import {
  FolderOpened,
  Document,
  CircleCheck,
  Star,
  Check
} from '@element-plus/icons-vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  currentType: {
    type: String,
    default: 'chapter'
  }
})

const emit = defineEmits(['update:modelValue', 'confirm'])

const visible = ref(props.modelValue)
const selectedType = ref(props.currentType)

const typeOptions = [
  {
    value: 'chapter',
    label: '章节',
    desc: '主要知识分类',
    icon: FolderOpened
  },
  {
    value: 'knowledge',
    label: '知识点',
    desc: '具体知识内容',
    icon: Document
  },
  {
    value: 'point',
    label: '关键点',
    desc: '重要知识点',
    icon: CircleCheck
  },
  {
    value: 'example',
    label: '示例',
    desc: '案例或练习',
    icon: Star
  }
]

watch(() => props.modelValue, (val) => {
  visible.value = val
})

watch(() => props.currentType, (val) => {
  selectedType.value = val
})

watch(visible, (val) => {
  emit('update:modelValue', val)
})

const selectType = (type) => {
  selectedType.value = type
}

const handleClose = () => {
  visible.value = false
}

const handleConfirm = () => {
  emit('confirm', selectedType.value)
  visible.value = false
}
</script>

<style scoped>
.type-selector {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.type-option {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border: 2px solid #E4E7ED;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
  position: relative;
}

.type-option:hover {
  border-color: #1A5EB2;
  background: #F0F7FF;
}

.type-option.selected {
  border-color: #1A5EB2;
  background: #E8F4FF;
}

.type-option-icon {
  flex-shrink: 0;
}

.type-option-chapter .type-option-icon {
  color: #1A5EB2;
}

.type-option-knowledge .type-option-icon {
  color: #67C23A;
}

.type-option-point .type-option-icon {
  color: #909399;
}

.type-option-example .type-option-icon {
  color: #E6A23C;
}

.type-option-info {
  flex: 1;
}

.type-option-label {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 4px;
}

.type-option-desc {
  font-size: 13px;
  color: #909399;
}

.check-icon {
  flex-shrink: 0;
  color: #67C23A;
}
</style>
