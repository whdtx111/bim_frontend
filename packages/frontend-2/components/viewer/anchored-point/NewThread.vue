<!-- eslint-disable vuejs-accessibility/no-autofocus -->
<template>
  <div
    v-if="modelValue.isVisible"
    class="absolute pointer-events-auto"
    :style="{
      ...modelValue.style,
      opacity: 1
    }"
  >
    <div class="relative">
      <!-- TODO: 点击物品后 显示一个加号图标 是评论的入口 // 这里先注释掉,
      等开关上线后加个v-if逻辑 -->
      <!-- 已加开关 -->
      <button
        v-show="tourStage.isReview"
        v-tippy="!modelValue.isExpanded ? '新增评论' : '关闭'"
        :class="`bg-foundation-2 ${
          modelValue.isExpanded ? 'outline outline-2 outline-primary' : ''
        } rounded-tr-full rounded-tl-full rounded-br-full w-8 h-8 -top-10 absolute flex justify-center items-center hover:shadow-md`"
        @click="onThreadClick"
      >
        <PlusIcon
          :class="`w-5 h-5 text-primary ${
            modelValue.isExpanded ? 'rotate-45' : ''
          } transition`"
        />
      </button>
      <div
        v-if="modelValue.isExpanded"
        ref="threadContainer"
        class="absolute hover:bg-foundation transition bg-white/80 dark:bg-neutral-800/90 dark:hover:bg-neutral-800 backdrop-blur-sm rounded-lg shadow-md"
      >
        <div class="relative">
          <ViewerCommentsEditor
            ref="editor"
            v-model="commentValue"
            prompt="按enter键进行注释"
            max-height="300px"
            autofocus
            :disabled="isPostingNewThread"
            @submit="() => onSubmit()"
            @keydown="onKeyDownHandler"
          />
          <div class="w-full flex justify-end p-2 space-x-2">
            <div class="space-x-2">
              <FormButton
                v-tippy="'附加'"
                :icon-left="PaperClipIcon"
                hide-text
                text
                :disabled="isPostingNewThread"
                @click="trackAttachAndOpenFilePicker()"
              />

              <FormButton
                :icon-left="PaperAirplaneIcon"
                hide-text
                :loading="isPostingNewThread"
                @click="() => onSubmit()"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { PlusIcon, PaperAirplaneIcon, PaperClipIcon } from '@heroicons/vue/24/solid'
import { Nullable } from '@speckle/shared'
import { onKeyDown } from '@vueuse/core'
import {
  useIsTypingUpdateEmitter,
  ViewerNewThreadBubbleModel
} from '~~/lib/viewer/composables/commentBubbles'
import {
  CommentEditorValue,
  useSubmitComment
} from '~~/lib/viewer/composables/commentManagement'
import {
  isValidCommentContentInput,
  convertCommentEditorValueToInput
} from '~~/lib/viewer/helpers/comments'
import { useMixpanel } from '~~/lib/core/composables/mp'
import { useThreadUtilities } from '~~/lib/viewer/composables/ui'
import html2canvas from 'html2canvas'

const tourStage = useTourStageState()
const emit = defineEmits<{
  (e: 'update:modelValue', v: ViewerNewThreadBubbleModel): void
  (e: 'close'): void
}>()

const props = defineProps<{
  modelValue: ViewerNewThreadBubbleModel
}>()

const { onKeyDownHandler, updateIsTyping, pauseAutomaticUpdates } =
  useIsTypingUpdateEmitter()
const { closeAllThreads, open } = useThreadUtilities()

const editor = ref(null as Nullable<{ openFilePicker: () => void }>)
const commentValue = ref(<CommentEditorValue>{ doc: undefined, attachments: undefined })
const threadContainer = ref(null as Nullable<HTMLElement>)
const isPostingNewThread = ref(false)

// const { style } = useExpandedThreadResponsiveLocation({
//   threadContainer,
//   width: 320
// })
const createThread = useSubmitComment()

const onThreadClick = () => {
  const newIsExpanded = !props.modelValue.isExpanded
  if (!newIsExpanded) {
    updateIsTyping(false)
  }
  emit('update:modelValue', {
    ...props.modelValue,
    isExpanded: newIsExpanded
  })
}

const imgUrl = ref()
const getScreenShot = (id: string) => {
  const element = document.querySelector('#renderer') as HTMLElement
  html2canvas(element, {
    allowTaint: true,
    useCORS: true,
    scrollY: 0,
    scrollX: 0,
    height: element.clientHeight,
    width: element.clientWidth
  }).then((itsCanvas) => {
    imgUrl.value = base64ToFile(downloadQRImg(itsCanvas))
    upLoadScreenShot(id)
  })
}
const base64ToFile = (base64: any) => {
  const byteCharacters = atob(base64.split(',')[1])
  const byteArrays = []
  for (let i = 0; i < byteCharacters.length; i++) {
    byteArrays.push(byteCharacters.charCodeAt(i))
  }
  const blob = new Blob([new Uint8Array(byteArrays)], { type: 'image/jpeg' })
  const file = new File([blob], '三维场景快照', { type: blob.type })
  console.log(file)
  return file
}
const downloadQRImg = (canvas: any) => {
  /** 新Image对象，可以理解为DOM */
  const image = new Image()
  /** 解决跨域 Canvas 污染问题 */
  image.setAttribute('crossOrigin', 'anonymous')
  /** canvas.toDataURL 返回的是一串Base64编码的URL,指定格式 PNG */
  const imgUrl = canvas.toDataURL('image/png')
  image.src = imgUrl
  return imgUrl
}

const upLoadScreenShot = (id: string) => {
  const formData = new FormData()
  formData.append('file', imgUrl.value)
  formData.append('id', id)
  fetch('/wbe/sp/objsnapshot/uploadComment.do', {
    method: 'POST',
    body: formData
  }).then((res: any) => {
    if (res.ok === true) {
      ElMessage({
        type: 'success',
        message: '快照保存成功'
      })
    } else {
      ElMessage({
        message: res.msg || '快照保存失败',
        type: 'warning'
      })
    }
  })
}

// NOTE: will be used later, keep
// const submitEmoji = (emoji: string) =>
//   onSubmit({ doc: RichTextEditor.convertBasicStringToDocument(emoji) })
const mp = useMixpanel()

const onSubmit = (comment?: CommentEditorValue) => {
  comment ||= comment || commentValue.value
  if (!comment?.doc) return

  const content = convertCommentEditorValueToInput(commentValue.value)
  if (!isValidCommentContentInput(content)) return

  isPostingNewThread.value = true
  pauseAutomaticUpdates.value = true
  updateIsTyping(true) // so that user shows up as typing until the new bubble appears
  const res = createThread(content)
    .then(async (newThread) => {
      const threadId = newThread?.id
      if (!threadId) return
      console.log(threadId)
      getScreenShot(threadId)
      // switch to new thread
      await open(threadId)
    })
    .finally(() => {
      isPostingNewThread.value = false
      updateIsTyping(false)
      pauseAutomaticUpdates.value = false
    })

  mp.track('Comment Action', { type: 'action', name: 'create' })
  // Marking all uploads as in use to prevent cleanup
  comment.attachments?.forEach((a) => {
    a.inUse = true
  })
}

const trackAttachAndOpenFilePicker = () => {
  editor.value?.openFilePicker()
  mp.track('Comment Action', { type: 'action', name: 'attach' })
}

onKeyDown('Escape', () => {
  if (props.modelValue.isExpanded) {
    onThreadClick()
  }
})

watch(
  () => props.modelValue.isExpanded,
  async (newVal) => {
    if (newVal) {
      await closeAllThreads()
    }
    commentValue.value = {
      doc: undefined,
      attachments: undefined
    }
  }
)
</script>
