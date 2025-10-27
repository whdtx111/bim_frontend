<template>
  <div class="simple-button-test">
    <h3>简单按钮测试</h3>

    <!-- 测试基本按钮 -->
    <div class="test-row">
      <h4>基本按钮测试:</h4>
      <ViewerControlsButtonToggle v-tippy="'测试按钮'" flat @click="testClick">
        <i class="iconfont icon-bar-moxing" />
      </ViewerControlsButtonToggle>
    </div>

    <!-- 测试禁用按钮 -->
    <div class="test-row">
      <h4>禁用按钮测试:</h4>
      <ViewerControlsButtonToggle
        v-tippy="'禁用按钮'"
        flat
        :disabled="true"
        @click="testClick"
      >
        <i class="iconfont icon-bar-moxing" />
      </ViewerControlsButtonToggle>
    </div>

    <!-- 测试启用按钮 -->
    <div class="test-row">
      <h4>启用按钮测试:</h4>
      <ViewerControlsButtonToggle
        v-tippy="'启用按钮'"
        flat
        :disabled="false"
        @click="testClick"
      >
        <i class="iconfont icon-bar-moxing" />
      </ViewerControlsButtonToggle>
    </div>

    <!-- 测试不同图标 -->
    <div class="test-row">
      <h4>不同图标测试:</h4>
      <ViewerControlsButtonToggle v-tippy="'剖切图标'" flat @click="testClick">
        <i class="iconfont icon-bar-pouqie" />
      </ViewerControlsButtonToggle>

      <ViewerControlsButtonToggle v-tippy="'缩放图标'" flat @click="testClick">
        <i class="iconfont icon-bar-suofang" />
      </ViewerControlsButtonToggle>
    </div>

    <div class="test-row">
      <h4>点击结果:</h4>
      <p>{{ clickResult }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const clickResult = ref('还没有点击任何按钮')

const testClick = () => {
  clickResult.value = `按钮被点击了! 时间: ${new Date().toLocaleTimeString()}`
  console.log('按钮被点击了!')
}
</script>

<style scoped>
.simple-button-test {
  padding: 20px;
  border: 2px solid #007bff;
  border-radius: 8px;
  margin: 20px;
  background: #f8f9fa;
}

.test-row {
  margin: 15px 0;
  padding: 10px;
  background: white;
  border-radius: 4px;
  border: 1px solid #ddd;
}

.test-row h4 {
  margin: 0 0 10px 0;
  color: #333;
}

.test-row p {
  margin: 5px 0;
  color: #666;
}
</style>
