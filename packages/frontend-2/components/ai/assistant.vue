<template>
  <el-tooltip class="box-item" effect="dark" content="点击打开AI助手" placement="left">
    <div
      class="assistant-fixed-icon"
      v-show="inProject && !showDialog"
      @click="openDialog"
      :style="assistanDisable ? 'pointer-events: none' : ''"
    >
      <img src="~~/assets/images/fmt.png" alt="" class="!w-[120px]" />
    </div>
  </el-tooltip>
  <ElDialog
    title="智能AI助手"
    v-model="showDialog"
    width="480px"
    :style="{ display: inProject ? 'auto' : 'none' }"
    :modal="false"
    :modal-penetrable="true"
    style="position: fixed; right: 20px; height: 720px"
    draggable
    class="ai-assistant-dailog"
  >
    <div class="flex flex-col h-full w-full dialog-container">
      <el-scrollbar height="500px">
        <div class="content-area">
          <div class="intro-card my-2">
            <div class="label">
              <div class="title">欢迎使用文件智能解析助手</div>
              <div class="content">AI大模型多模态生成结果，让复杂文档开口说话</div>
            </div>
            <div class="icon-logo"></div>
          </div>
          <div class="chat-card" v-for="item in chatList">
            <div class="w-full flex flex-row-reverse">
              <div class="question">{{ item.keyword }}</div>
            </div>
            <ElDivider />
            <div class="w-full flex">
              <div class="answer">{{ item.answer.article }}</div>
            </div>
          </div>
        </div>
      </el-scrollbar>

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
const assistanId = ref('')
const chatId = ref('')

const route = useRoute()
const chatList = ref<Array<Question>>([
  {
    keyword: '统计结构荷载情况',
    answer: {
      article:
        '结构负载按建筑功能分区归类整理包括： 一、公共区域 楼梯系统 标准荷载(SIDL)：1.5kN/m² 活荷载(LLn)：2.0kN/m² 二、仓储空间2. 储存灯具 标准荷载(SIDL)：2.0kN/m² 局部荷载(LLp)：8.0kN/m² 三、居住单元3. 住宅区荷载（按结构类型细分）▎ 重型结构部分• 标准荷载(SIDL)：2.0kN/m²• 活荷载(LLn)：2.0kN/m²• 墙体荷载(Wall)：4.2kN/m²▎ 轻型结构部分• 标准荷载(SIDL)：2.0kN/m²• 活荷载(LLn)：2.0kN/m²• 轻质墙体(Wall)：3.0kN/m² 四、屋面系统4. 屋顶区域（按使用功能细分）▎ 通行屋顶• 标准荷载(SIDL)：3.4kN/m²• 活荷载(LLn)：3.0kN/m²▎ 设备层(MEP)• 标准荷载(SIDL)：4.2kN/m²• 高位荷载(LLh)：5.0kN/m²▎ 屋顶露台• 标准荷载(SIDL)：4.2kN/m²• 活荷载(LLh)：5.0kN/m²▎ 未来扩展区(7A)• 标准荷载(SIDL)：4.2kN/m²• 活荷载(LLn)：2.0kN/m²• 轻质隔墙(Wall)：3.0kN/m²',
      quotes: []
    },
    status: 'answered'
  }
])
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
  if (assistanId.value) {
    return
  }
  const dataSetId = await getDataSetId(projectId.value as string)
  const { data } = dataSetId
  if (Array.isArray(data)) {
    const id = data[0].id

    const result = await createAiSession({
      dataset_ids: [id],
      name: projectId.value as string
    })
  }
}

const initAssistant = async () => {
  await createAiSessionByPorjectId()
}

const assistanDisable = computed(() => {
  return !assistanId.value
})

const createChat = () => {}

const openDialog = () => {
  if (assistanDisable.value) {
    return
  }
  showDialog.value = true
}

defineExpose({
  initAssistant
})

watch(
  () => assistanId.value,
  (newVal) => {
    // clearChatList()
    // createAiSessionByPorjectId()
    if (newVal) {
      createChat()
    }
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
    height: calc(100% - 73px);
  }
  .dialog-container {
    position: relative;
    .content-area {
      height: calc(100% - 112px);
      padding: 0 12px;

      .intro-card {
        width: 424px;
        height: 90px;
        display: flex;
        flex-shrink: 0;
        border-radius: 12px;
        background: var(---Primary-1, #f1f7ff);
        padding: 0 0 20px 20px;
        justify-content: space-between;

        .label {
          .title {
            margin-top: 20px;

            color: #000;
            font-family: 'Source Han Sans CN';
            font-size: 18px;
            font-style: normal;
            font-weight: 500;
            line-height: 26px; /* 144.444% */
            letter-spacing: -0.09px;
            margin-bottom: 4px;
          }

          .content {
            color: var(---gray-6, #667085);
            font-family: 'Source Han Sans CN';
            font-size: 12px;
            font-style: normal;
            font-weight: 500;
            line-height: 20px; /* 166.667% */
            letter-spacing: -0.06px;
          }
        }

        .icon-logo {
          background-image: url('../../assets/images/ai-logo.png');
          width: 122px;
          height: 81px;
          flex-shrink: 0;
          aspect-ratio: 122/81;
        }
      }

      .chat-card {
        .question {
          display: flex;
          width: 168px;
          height: 48px;
          padding: 12px 20px;
          justify-content: center;
          align-items: center;
          gap: 10px;
          border-radius: 8px;
          background: var(---gray-2, #f2f4f7);
        }

        .answer {
          color: var(---3, #182230);
          font-family: 'Source Han Sans CN';
          font-size: 16px;
          font-style: normal;
          font-weight: 500;
          line-height: 24px; /* 150% */
          letter-spacing: -0.08px;
        }
      }
    }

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
