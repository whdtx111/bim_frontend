<template>
  <el-scrollbar>
    <el-upload
      v-if="form.fileList.length"
      v-model:file-list="form.fileList"
      list-type="picture-card"
    >
      <template #file="{ file ,index}">
        <el-image
          :src="file.url"
          :zoom-rate="1.2"
          :max-scale="7"
          :min-scale="0.2"
          :preview-src-list="[file.url]"
          :initial-index="4"
          fit="cover"
          class="w-full"
        />
        <div class="remove">
          <ElIcon class="cursor-pointer" @click="handleRemove(file,index)">
            <DeleteFilled/>
          </ElIcon>
        </div>
      </template>
      <slot name="upload"></slot>
    </el-upload>
    <el-empty v-else description="暂无照片" :image-size="60" class="!p-4"></el-empty>
  </el-scrollbar>
</template>

<script lang="ts" setup>
import type {UploadFile} from 'element-plus'
import {DeleteFilled} from "@element-plus/icons-vue";

const emits = defineEmits(['remove-picture'])

const props: any = defineProps({
  form: {
    type: Object
  }
})


const handleRemove = (file: UploadFile, index: number) => {
  ElMessageBox.confirm(
    '确认删除图片？删除后，所有协同人员无法查看此图片',
    '确认删除',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning',
      buttonSize : 'default'
    }).then(() => {
    props?.form.fileList.splice(index, 1)
    emits('remove-picture', file)
  })

}
</script>

<style scoped lang="scss">
:deep .el-upload-list--picture-card {
  flex-wrap: nowrap;
  gap: 8px;

  .el-upload {
    display: none;
  }

  .el-upload-list__item-thumbnail {
    object-fit: cover;
  }

  .el-upload-list__item {
    border-radius: 0;
    width: 120px;
    height: 100px;
    border: none;
    margin: 0;

    .remove {
      position: absolute;
      width: 100%;
      display: flex;
      justify-content: center;
      align-items: center;
      bottom: 0;
      background: #0000006B;
      z-index: 1;
      font-size: 16px;
      color: #fff;
      height: 24px;
    }

    /*.el-upload-list__item-status-label{
      display: none;
    }*/
  }
}
</style>
