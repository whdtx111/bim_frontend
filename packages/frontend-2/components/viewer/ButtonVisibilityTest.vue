<template>
  <div class="button-visibility-test">
    <h3>按钮可见性测试</h3>

    <div class="test-section">
      <h4>剖切状态: {{ isSectionBoxEnabled ? '启用' : '禁用' }}</h4>
      <button @click="toggleSectionBox">
        {{ isSectionBoxEnabled ? '禁用剖切' : '启用剖切' }}
      </button>
    </div>

    <div class="test-section">
      <h4>剖面图按钮状态:</h4>
      <ViewerControlsButtonToggle
        v-tippy="'生成剖面图'"
        flat
        :disabled="!isSectionBoxEnabled"
        @click="testClick"
      >
        <i class="iconfont icon-bar-moxing" />
      </ViewerControlsButtonToggle>
      <p>按钮应该{{ isSectionBoxEnabled ? '可用' : '禁用' }}</p>
    </div>

    <div class="test-section">
      <h4>调试信息:</h4>
      <pre>{{ debugInfo }}</pre>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useSectionBoxUtilities } from '~/lib/viewer/composables/ui'

const { toggleSectionBox, isSectionBoxEnabled } = useSectionBoxUtilities()

const testClick = () => {
  console.log('剖面图按钮被点击了!')
  alert('剖面图按钮被点击了!')
}

const debugInfo = computed(() => {
  return {
    isSectionBoxEnabled: isSectionBoxEnabled.value,
    buttonDisabled: !isSectionBoxEnabled.value,
    timestamp: new Date().toISOString()
  }
})
</script>

<style scoped>
.button-visibility-test {
  padding: 20px;
  border: 1px solid #ddd;
  border-radius: 8px;
  margin: 20px;
}

.test-section {
  margin: 15px 0;
  padding: 10px;
  background: #f5f5f5;
  border-radius: 4px;
}

.test-section h4 {
  margin: 0 0 10px 0;
  color: #333;
}

.test-section button {
  padding: 8px 16px;
  background: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  margin-right: 10px;
}

.test-section button:hover {
  background: #0056b3;
}

pre {
  background: #f8f9fa;
  padding: 10px;
  border-radius: 4px;
  font-size: 12px;
  overflow-x: auto;
}
</style>
