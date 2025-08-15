<template>
  <el-tooltip class="box-item" effect="dark" content="点击打开AI助手" placement="left">
    <div
      class="fixed-icon"
      v-show="inProject && !showDialog && false"
      @click="showDialog = true"
    >
      <img src="~~/assets/images/fmt.png" alt="" class="!w-[120px]" />
    </div>
  </el-tooltip>
  <ElDialog
    title="AI助手"
    v-model="showDialog"
    width="400px"
    :style="{ display: inProject ? 'auto' : 'none' }"
    :modal="false"
    :modal-penetrable="true"
    style="position: fixed; right: 20px; height: 600px"
    draggable
  >
    <div class="flex flex-col h-full">
      <div class="flex justify-end p-4">
        <el-button type="primary" size="small" @click="showDialog = false">
          关闭
        </el-button>
      </div>
      <div class="flex flex-col flex-1">
        <div class="flex justify-center items-center h-1/2">
          <img src="~~/assets/images/ai.png" alt="" class="!w-[120px]" />
        </div>
        <div class="flex justify-center items-center h-1/2">
          <el-button type="primary" size="small">开始对话</el-button>
        </div>
      </div>
    </div>
  </ElDialog>
</template>
<script setup lang="ts">
import { ref } from 'vue'

interface Doc {
  label: string;
  id: string;
}

interface Answer {
  article: string;
  quotes: Array<Doc>
}

interface Question {
  keyword: string;
  answer: Answer;
  status: 'pending' | 'answering' | 'answered'
}


const route = useRoute()
const chatList = ref<Array<Question>>([]);
const currentKeyword = ref('');
const clearChatList = () => {
  chatList.value = [];
}
const projectId = computed(() => {
  return route.params.id;
})
const submitKeyword = () => {

}

watch(() => projectId.value, (newVal) => {
  clearChatList();
})
const inProject = computed(() => {
  return route.path.includes('/dacp')
})

watch(
  () => inProject.value,
  (newVal) => {
    if (!newVal) {
      showDialog.value = false
    }
  }
)

const showDialog = ref(false)
</script>
<style lang="scss" scoped>
.fixed-icon {
  position: fixed;
  bottom: 100px;
  right: 100px;
  cursor: pointer;
  width: 48px;
  height: 48px;
}
</style>
