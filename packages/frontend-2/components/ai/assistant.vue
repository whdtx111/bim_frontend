<template>
  <el-tooltip class="box-item" effect="dark" content="点击打开AI助手" placement="left">
    <div
      class="assistant-fixed-icon"
      v-show="inProject && !showDialog && false"
      @click="showDialog = true"
    >
      <img src="~~/assets/images/fmt.png" alt="" class="!w-[120px]" />
    </div>
  </el-tooltip>
  <ElDialog
    title="智能AI助手"
    v-model="showDialog"
    width="400px"
    :style="{ display: inProject ? 'auto' : 'none' }"
    :modal="false"
    :modal-penetrable="true"
    style="position: fixed; right: 20px; height: 600px"
    draggable
    class="ai-assistant-dailog"
  >
    <div class="flex flex-col h-full dialog-container">
      <div class="question-content">
        <ElInput
          v-model="currentKeyword"
          placeholder="请输入想要提问的问题"
          type="textarea"
          :rows="3"
        />
        <div class="footer">
          <el-dropdown trigger="click">
            <el-button>
              全部文件
              <el-icon class="el-icon--right"><arrow-down /></el-icon>
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item v-for="item in files" :key="item.id">
                  {{ item.name }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
          <ElTooltip
            :content="btnDiasbled ? '请输入问题或等待问题回答完毕' : '点击发送'"
            effect="light"
          >
            <ElButton
              type="primary"
              @click="submitKeyword"
              :disabled="btnDiasbled"
              icon="Top"
              circle
            ></ElButton>
          </ElTooltip>
        </div>
      </div>
    </div>
  </ElDialog>
</template>
<script setup lang="ts">
import { ref } from 'vue'
import { createAiSession, getDataSetId } from '@/lib/auth/services/ai'

interface Doc {
  label: string
  id: string
}

interface Answer {
  article: string
  quotes: Array<Doc>
}

interface Question {
  keyword: string
  answer: Answer
  status: 'pending' | 'answering' | 'answered'
}

interface File {
  name: string
  id: string
}

const files = ref<Array<File>>([])
const currentFile = ref('')

const route = useRoute()
const chatList = ref<Array<Question>>([])
const currentKeyword = ref('')
const clearChatList = () => {
  chatList.value = []
  currentKeyword.value = ''
  currentFile.value = ''
  files.value = []
}
const projectId = computed(() => {
  return route.params.id
})
const submitKeyword = () => {}

const btnDiasbled = computed(() => {
  return (
    currentKeyword.value.trim().length === 0 ||
    chatList.value.find((item) => item.status === 'answering')
  )
})

const createAiSessionByPorjectId = async () => {
  const dataSetId = await getDataSetId(projectId.value as string)
  const result = await createAiSession({
    dataset_ids: dataSetId,
    name: projectId.value as string
  })
}
watch(
  () => projectId.value,
  (newVal) => {
    clearChatList()
    createAiSessionByPorjectId()
  }
)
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
<style lang="scss">
.assistant-fixed-icon {
  position: fixed;
  bottom: 100px;
  right: 100px;
  cursor: pointer;
  width: 48px;
  height: 48px;
  z-index: 100;
}

.ai-assistant-dailog {
  .el-dialog__body {
    height: calc(100% - 67px);
  }
  .dialog-container {
    position: relative;

    .question-content {
      position: absolute;
      bottom: 0;
      width: 100%;
      padding: 12px;
      border-radius: 4px;
      border: 1px solid #eee;

      .el-textarea,
      .el-input--small {
        textarea {
          box-shadow: none !important;
          padding: 0;
          resize: none;
        }
      }

      .footer {
        display: flex;
        justify-content: space-between;
        margin-top: 8px;
      }
    }
  }
}
</style>
