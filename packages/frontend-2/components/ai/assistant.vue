<template>
  <el-tooltip
    class="box-item"
    effect="dark"
    content="点击打开AI助手"
    placement="left"
    ref="tooltipRef"
  >
    <div
      class="assistant-fixed-icon"
      v-show="inProject && !showDialog"
      draggable
      @dragstart="dragStart"
      @dragend="dragEnd"
      @click="openDialog"
      :style="assistanDisable ? 'pointer-events: none' : ''"
    >
      <img src="~~/assets/images/fmt.png" alt="" class="!w-[120px]" />
    </div>
  </el-tooltip>
  <ElDialog
    title="智能AI助手"
    v-model="showDialog"
    width="420px"
    ref="dialogRef"
    :modal="false"
    :modal-penetrable="true"
    style="position: fixed; right: 20px; height: calc(100vh - 60px); bottom: 0"
    draggable
    class="ai-assistant-dailog"
  >
    <div class="flex flex-col h-full w-full dialog-container">
      <el-scrollbar height="560px" ref="scrollRef">
        <div class="content-area" ref="contentRef">
          <div class="intro-card my-2">
            <div class="label">
              <div class="title">欢迎使用文件智能解析助手</div>
              <div class="content">AI大模型多模态解析，让复杂文档开口说话</div>
            </div>
            <div class="icon-logo"></div>
          </div>
          <div class="chat-card" v-for="item in chatList">
            <div class="w-full flex flex-row-reverse">
              <div class="question">{{ item.keyword }}</div>
            </div>
            <ElDivider />
            <div class="w-full">
              <div class="answer" v-html="item.answer.article"></div>
              <div class="quotes" v-if="item.answer.quotes.length">
                <div class="headers flex">
                  <svg class="icon svg-icon quote-icon" aria-hidden="true">
                    <use xlink:href="#icon-a-Frame6"></use>
                  </svg>
                  <div class="title">引用（{{ item.answer.quotes.length }}）</div>
                  <el-divider></el-divider>
                  <span
                    class="icon iconfont icon-zhedie"
                    :class="[item.answer.isCollapse ? '' : 'rotate-180']"
                    @click="item.answer.isCollapse = !item.answer.isCollapse"
                  ></span>
                </div>
                <div
                  class="tag-list"
                  v-if="
                    !item.answer.isCollapse &&
                    item.answer.quotes.find((item) =>
                      orderIndexArr[0].includes(item.type)
                    )
                  "
                >
                  <div class="line"></div>
                  <span class="icon iconfont icon-moxingchakan"></span>
                  <div
                    v-for="(quote, index) in item.answer.quotes"
                    :key="quote.id"
                    v-show="orderIndexArr[0].includes(quote.type)"
                    class="tag-link"
                  >
                    <div class="order">{{ index + 1 }}</div>
                    <span class="icon iconfont icon-link"></span>
                    <div
                      class="name"
                      @click="gotoFile(quote)"
                      :title="quote.document_name"
                    >
                      {{ quote.document_name.slice(0, 10) }}
                    </div>
                  </div>
                </div>
                <div
                  class="tag-list"
                  v-if="
                    !item.answer.isCollapse &&
                    item.answer.quotes.find((item) =>
                      orderIndexArr[1].includes(item.type)
                    )
                  "
                >
                  <div class="line"></div>
                  <span class="icon iconfont icon-tuzhiziliao"></span>
                  <div
                    v-for="(quote, index) in item.answer.quotes"
                    :key="quote.id"
                    v-show="orderIndexArr[1].includes(quote.type)"
                    class="tag-link"
                  >
                    <div class="order">{{ index + 1 }}</div>
                    <span class="icon iconfont icon-link"></span>
                    <div
                      class="name"
                      @click="gotoFile(quote)"
                      :title="quote.document_name"
                    >
                      {{ quote.document_name.slice(0, 10) }}
                    </div>
                  </div>
                </div>
                <div
                  class="tag-list"
                  v-if="
                    !item.answer.isCollapse &&
                    item.answer.quotes.find((item) =>
                      orderIndexArr[2].includes(item.type)
                    )
                  "
                >
                  <div class="line"></div>
                  <span class="icon iconfont icon-documentation-files"></span>
                  <div
                    v-for="(quote, index) in item.answer.quotes"
                    :key="quote.id"
                    v-show="orderIndexArr[2].includes(quote.type)"
                    class="tag-link"
                  >
                    <div class="order">{{ index + 1 }}</div>
                    <span class="icon iconfont icon-link"></span>
                    <div
                      class="name"
                      @click="gotoFile(quote)"
                      :title="quote.document_name"
                    >
                      {{ quote.document_name.slice(0, 10) }}
                    </div>
                  </div>
                </div>
              </div>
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
          style="font-size: 14px"
          @keyup.enter.prevent="submitKeyword"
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
import { useAppStore } from '~/lib/core/helpers/pinia'
import { modelRoute, modelVersionsRoute } from '~~/lib/common/helpers/route'
import { emit } from '~/lib/common/helpers/emitter'

import {
  getAssistanIdByProjectId,
  conversationChat,
  createSession
} from '@/lib/auth/services/ai'
import { getFileId } from '~~/lib/auth/services/model'

interface Doc {
  label: string
  id: string
}

interface Answer {
  article: string
  quotes: Array<Chunk>
  isCollapse?: boolean
}

interface Question {
  keyword: string
  answer: Answer
  status: 'pending' | 'answering' | 'answered' | 'failed'
}

interface Chunk {
  content: string
  id: string
  image_id?: string
  document_name: string
  doc_type: string
  type?: string
}

interface File {
  name: string
  id: string
}

const tooltipRef = ref()
const files = ref<Array<File>>([])
const currentFile = ref('')
const chatId = ref('')
const sessionId = ref('')
const models = inject<any>('models')
const dialogRef = ref()
const scrollRef = ref()
const contentRef = ref()
const route = useRoute()
const chatList = ref<Array<Question>>([])
const currentKeyword = ref('')
const orderIndexArr = [
  ['rvt', 'ifc', 'obj', 'stl'],
  ['dwg', 'pdf'],
  ['xlsx', 'doc', 'docx', 'xls', 'ppt', 'pptx']
]
const clearChatList = () => {
  chatList.value = []
  currentKeyword.value = ''
  currentFile.value = ''
  files.value = []
}
const projectId = computed(() => {
  return route.params.id
})

const {
  public: { IS_DEV }
} = useRuntimeConfig()
const appStore = useAppStore()
const router = useRouter()

const handleModel = async (model: any) => {
  let isVip = false
  const path = modelRoute(projectId.value, model.id, '', isVip)
  return path
}

const linkModels = (file) => {
  const { objectId } = file
  console.log('objectId', objectId)
  const res = models?.value.items.filter((item: any) => {
    return objectId.includes(item.id)
  })
  return res || []
}

const graphFileUrl = (drawing) => {
  const link = linkModels(drawing) ? linkModels(drawing)[0]?.id : 'null'
  const fileId = drawing.id
  let url = `/dacp/${projectId.value}/models/${link}/files/${fileId}`
  if (drawing.mapId) {
    const mapId = drawing.mapId
    url = `/dacp/${projectId.value}/models/${link}/dwg/${mapId}`
  }
  return url
}

const docFileUrl = (file: any) => {
  const link = linkModels(file).length ? linkModels(file)[0]?.id : 'null'
  const url = `/dacp/${projectId.value}/models/${link}/files/${file.id}`
  return url
}

const createSessionId = async () => {
  const name = currentKeyword.value
  const result = await createSession(chatId.value, name)

  if (result.code === 0) {
    sessionId.value = result.data.id
  }
}

function safeJsonParse(str) {
  try {
    return JSON.parse(str)
  } catch (e) {
    try {
      const clean = str
        .replace(/[\u0000-\u0019]+/g, '')
        .replace(/\r\n|\r|\n/g, '\\n')
        .replace(/\t/g, '\\t')
      return JSON.parse(clean)
    } catch (e2) {
      return null // 解析失败时返回 null
    }
  }
}

const renderArticle = (article: string, chunks: Array<Chunk>) => {
  // let renderedArticle = article
  // chunks
  //   .filter((item) => !!item.image_id)
  //   .forEach((chunk, index) => {
  //     if (chunk.doc_type !== 'image') return
  //     const re = new RegExp(`ID:${index}`, 'g')
  //     const re1 = new RegExp(`\\[ID:${index}\\]`, 'g')
  //     renderedArticle = renderedArticle.replace(re1, '').replace(re, '')
  //   })
  // return renderedArticle
  return article.replace(/\[?ID:\d+\]?/g, '')
}

const chatWithAI = () => {
  conversationChat(chatId.value, sessionId.value, currentKeyword.value).then(
    (response) => {
      if (!response.ok) {
        throw new Error('Network response was not ok')
      }
      const newItem: Question = {
        keyword: currentKeyword.value,
        answer: {
          article: '',
          quotes: []
        },
        status: 'answering'
      }
      const index = chatList.value.length
      chatList.value.push(newItem)
      currentKeyword.value = ''

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      // 读取流
      let result = ''
      let lastData
      reader.read().then(function processText({ done, value }) {
        if (done) {
          // chatList.value[index].status = 'answered'
          return
        }
        // newItem.status = 'answering'
        result += decoder.decode(value, { stream: true })

        // 处理接收到的流数据
        // SSE 数据通常按事件进行分隔，你可以在这里进行自定义处理
        const events = result.split('\n\n') // 每个事件之间用两个换行符分隔
        events.forEach((event) => {
          if (!event.trim()) return

          const eventData = event.split('\n')
          const dataLine = eventData.find((line) => line.startsWith('data:'))
          const eventContent = dataLine.slice(5).trim() // 去掉 "data: "
          try {
            const jsonData = safeJsonParse(eventContent)
            if (!jsonData) {
              console.warn('解析失败，跳过', eventContent)
              return // 解析失败时直接返回，避免跨越函数边界
            }
            // 检查结束标志
            if (jsonData.data === true) {
              console.log('检测到流结束标记', jsonData, lastData)
              chatList.value[index].status = 'answered'
              debugger
              const { chunks: quoteChunks = [] } = lastData.data.reference

              const docNames = Array.from(
                new Set(quoteChunks.map((item) => item.document_name))
              )
              chatList.value[index].answer.quotes = docNames
                .map((name) => quoteChunks.find((item) => item.document_name === name))
                .map((item) => ({
                  ...item,
                  type: item.document_name.split('.').pop()
                }))
                .sort((a, b) => {
                  return (
                    orderIndexArr.findIndex((item) => item.includes(a.type)) -
                    orderIndexArr.findIndex((item) => item.includes(b.type))
                  )
                })
              chatList.value[index].answer.isCollapse = false
              chatList.value[index].answer.article = renderArticle(
                lastData.data.answer,

                quoteChunks
              )
              scrollIntoBottom()
              return
            }
            lastData = jsonData

            chatList.value[index].answer.article = jsonData.data.answer
            // 滚动到最底部
            scrollIntoBottom()
          } catch (err) {
            console.warn('解析报错，跳过:', err)
          }
        })

        // 继续读取
        reader.read().then(processText)
      })
    }
  )
}

const scrollIntoBottom = () => {
  if (scrollRef.value) {
    scrollRef.value.setScrollTop(contentRef.value.offsetHeight - 500)
  }
}

const submitKeyword = async () => {
  if (sessionId.value) {
    chatWithAI()
  } else {
    await createSessionId()
    chatWithAI()
  }
}

const btnDiasbled = computed(() => {
  return (
    currentKeyword.value.trim().length === 0 ||
    chatList.value.find((item) => item.status === 'answering')
  )
})

const getAIAssistantId = async () => {
  if (!projectId.value) return

  const result = await getAssistanIdByProjectId(projectId.value as string)
  if (result.code === 0) {
    chatId.value = result.data.filter((item) => item.name === projectId.value)[0]?.id
  }
}

const initAssistant = async () => {
  if (chatId.value) return

  await getAIAssistantId()
}

const assistanDisable = computed(() => {
  return !chatId.value
})

const createChat = () => {}

const openDialog = () => {
  if (assistanDisable.value) {
    return
  }
  showDialog.value = true
}

const dragStart = (e: DragEvent) => {
  tooltipRef.value.hide()
}

const dragEnd = (e: DragEvent) => {
  e.preventDefault()
  const { clientX, clientY } = e
  const icon = document.querySelector('.assistant-fixed-icon') as HTMLElement
  icon.style.left = `${clientX - 34}px`
  icon.style.top = `${clientY - 34}px`
}

const gotoFile = async (chunk: Chunk) => {
  const file = await getFileId({
    streamId: projectId.value as string,
    name: chunk.document_name
    // name: '公路工程一般桥梁.xlsx'
  })
  let url = ''
  if (['rvt', 'ifc', 'obj', 'stl'].includes(chunk.type)) {
    url = await handleModel(file)
  } else if (['dwg', 'pdf'].includes(chunk.type)) {
    url = graphFileUrl(file)
  } else if (['xlsx', 'doc', 'docx', 'xls', 'ppt', 'pptx'].includes(chunk.type)) {
    url = docFileUrl(file)
  }
  if (url) {
    router.push(url)
  }
}

// defineExpose({
//   initAssistant
// })

watch(
  () => projectId.value,
  (newVal) => {
    chatId.value = ''
    if (!newVal) return
    clearChatList()
    initAssistant()
  }
)
const inProject = computed(() => {
  return route.path.includes('/dacp')
})

watch(
  () => inProject.value,
  (newVal) => {
    if (!newVal) {
      dialogRef.value?.handleClose()
    }
  }
)

const handleListener = () => {
  emit.on('init-ai-assistant', () => initAssistant())
}

onMounted(() => {
  initAssistant()
  handleListener()
})

const showDialog = ref(false)
</script>
<style lang="scss">
.assistant-fixed-icon {
  position: fixed;
  bottom: 100px;
  right: 100px;
  cursor: pointer;
  width: 68px;
  height: 68px;
  z-index: 100;
}

.ai-assistant-dailog {
  .el-dialog__body {
    height: calc(100% - 53px);
  }
  .dialog-container {
    position: relative;
    .content-area {
      height: calc(100% - 112px);

      .intro-card {
        width: 100%;
        height: 90px;
        display: flex;
        flex-shrink: 0;
        border-radius: 12px;
        background: var(---Primary-1, #f1f7ff);
        padding: 0 0 20px 12px;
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
        margin-bottom: 20px;
        .question {
          display: flex;
          max-width: 268px;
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
          width: 100%;
        }

        .quotes {
          .headers {
            gap: 8px;
            padding: 4px;
            align-items: center;
            width: 100%;

            .quote-icon {
              width: 20px;
              height: 20px;
            }

            .title {
              color: var(---4, #344054);
              font-family: 'Source Han Sans CN';
              font-size: 16px;
              font-style: normal;
              font-weight: 700;
              line-height: 24px; /* 150% */
              letter-spacing: -0.08px;
              min-width: 94px;
              max-width: 110px;
            }

            .icon-zhedie {
              width: 20px;
              height: 20px;
              cursor: pointer;
            }
          }

          .tag-list {
            position: relative;
            display: flex;
            width: 100%;
            padding: 6px 0;
            gap: 8px;
            .icon {
              width: 20px;
              height: 20px;
              margin: 0 4px;
            }

            .line {
              display: none;
              border-left: 1px solid #d0d5dd;
              width: 14px;
              ::after {
                position: absolute;
                width: 100%;
                top: 14px;
              }
              .icon {
                font-size: 20px;
              }
            }

            .tag-link {
              display: flex;
              align-items: center;
              gap: 2px;
              border-radius: 4px;
              border: 1px solid var(---gray-3, #eaecf0);
              padding-right: 8px;
              .order {
                width: 20px;
                color: var(---gray-6, #667085);
                background-color: #f2f4f7;
                text-align: center;
                font-family: 'Source Han Sans CN';
                font-size: 12px;
                font-style: normal;
                font-weight: 500;
                line-height: 20px; /* 166.667% */
              }

              .icon-link {
                font-size: 16px;
                color: #499df2;
              }

              .name {
                color: var(---gray-8, #344054);
                font-family: 'Source Han Sans CN';
                font-size: 12px;
                font-style: normal;
                font-weight: 500;
                line-height: 20px; /* 166.667% */
                cursor: pointer;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
              }
            }
          }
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
