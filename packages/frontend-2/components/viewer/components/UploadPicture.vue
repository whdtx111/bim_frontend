<template>
  <div v-if="form.fileList.length" class="w-full">
    <div v-for="item in groupUploadList" :key="item.title" class="group-list">
      <template v-if="item.showItem">
        <span v-if="item.fileList.length">{{ item.title }}</span>
        <ElScrollbar>
          <div class="file-list">
            <div
              v-for="(file, index) in item.fileList"
              :key="file.id"
              class="file-list-item"
            >
              <ElImage
                v-if="isImage(file.name)"
                :src="file.url"
                :zoom-rate="1.2"
                :max-scale="7"
                :min-scale="0.2"
                :preview-src-list="[file.url]"
                :initial-index="4"
                fit="cover"
                class="w-full h-full image"
              >
                <template #viewer>
                  <span class="name-tag">{{ file.uploadUser }}</span>
                </template>
              </ElImage>
              <template v-else>
                <video
                  :ref="(el) => videoRef(el, file)"
                  :src="file.url"
                  class="video w-full h-full"
                ></video>
                <div class="video-play" @click="handleVideoClick(file)">
                  <ElIcon class="!text-white !text-3xl cursor-pointer">
                    <VideoPlay />
                  </ElIcon>
                </div>
              </template>
              <div class="name-tag">
                <span>{{ file.uploadUser }}</span>
              </div>
              <div class="remove">
                <ElIcon class="cursor-pointer" @click="handleRemove(file, index)">
                  <DeleteFilled />
                </ElIcon>
              </div>
            </div>
          </div>
        </ElScrollbar>
      </template>
    </div>
  </div>
  <ElEmpty v-else description="暂无照片" :image-size="60" class="!p-2"></ElEmpty>
</template>

<script lang="ts" setup>
import type { UploadFile } from 'element-plus'
import { DeleteFilled } from '@element-plus/icons-vue'

const emits = defineEmits(['remove-picture'])

const videoRefs: any = ref({})

const videoRef = (el: any, file: any) => {
  videoRefs.value[file.id] = el
}
const props: any = defineProps({
  form: {
    type: Object
  },
  isEdit: {
    type: Boolean
  }
})

const groupUploadList = computed(() => {
  const { fileList, checkStatus, problemStatus } = unref(props.form)
  const fileGroupList = [
    {
      checkStatus: '1',
      title: '合格图片/视频',
      fileList: [],
      showItem: true
    },
    {
      checkStatus: '2',
      title: '整改前图片/视频',
      fileList: [],
      showItem: true
    },
    {
      checkStatus: '4',
      title: '整改后图片/视频',
      fileList: [],
      showItem: true
    }
  ]
  debugger
  fileGroupList.forEach((group: any) => {
    group.fileList = fileList.filter(
      (item: any) => item.checkStatus === group.checkStatus
    )
    if (props.isEdit) {
      //编辑状态按 checkStatus 状态过滤展示
      if (group.checkStatus === checkStatus) {
        group.showItem = true
      } else {
        group.showItem = false
      }
    } else {
      debugger
      //编辑状态按 problemStatus 状态过滤展示
      if (problemStatus === '4') {
        //整改后合格
        if (group.checkStatus === '1') {
          group.showItem = false
        }
      } else {
        if (group.checkStatus === checkStatus) {
          group.showItem = group.fileList.length
        } else {
          group.showItem = false
        }
      }
    }
  })
  return fileGroupList
})
const isImage = (filename: string) =>
  /\.(gif|jpe?g|tiff?|png|webp|bmp)$/i.test(filename)

const handleRemove = (file: UploadFile, index: number) => {
  ElMessageBox.confirm('确认删除？删除后，所有协同人员无法查看', '确认删除', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning',
    buttonSize: 'default'
  }).then(() => {
    // eslint-disable-next-line vue/no-mutating-props
    props?.form.fileList.splice(index, 1)
    emits('remove-picture', file)
  })
}

const handleVideoClick = (file: any) => {
  const videoRef = videoRefs.value[file.id]
  videoRef.requestFullscreen()
  videoRef.play()
}
</script>

<style scoped lang="scss">
:deep .group-list {
  display: flex;
  flex-direction: column;
  .file-list {
    display: flex;
    gap: 8px;
    .name-tag {
      position: absolute;
      background: rgba(0, 0, 0, 0.4);
      color: #fff;
      padding: 0 12px;
      left: 0;
      top: 0;
    }
    .file-list-item {
      position: relative;
      border-radius: 0;
      width: 120px;
      height: 100px;
      border: none;
      margin: 0;
      flex-shrink: 0;
      display: flex;
      justify-content: center;
      align-items: center;
      video {
        background-color: black;
      }
      .video-play {
        position: absolute;
        background-color: rgba(0, 0, 0, 0.4196078431);
        width: 100%;
        height: calc(100% - 24px);
        margin-bottom: 24px;
        display: flex;
        justify-content: center;
        align-items: center;
      }
      .name-tag {
        position: absolute;
        background: rgba(0, 0, 0, 0.4);
        color: #fff;
        padding: 0 12px;
        left: 0;
        top: 0;
      }
      .remove {
        position: absolute;
        width: 100%;
        display: flex;
        justify-content: center;
        align-items: center;
        bottom: 0;
        background: #0000006b;
        z-index: 1;
        font-size: 16px;
        color: #fff;
        height: 24px;
      }
    }
  }
}

:deep .el-empty {
  &__description {
    margin-top: 0.5rem;
  }
}
</style>
