<template>
  <el-scrollbar>
    <el-upload
      v-model:file-list="form.fileList"
      list-type="picture-card"
    >
      <slot name = "upload"></slot>
      <template #file="{ file ,index}">
        <el-image
          :src="file.url"
          :zoom-rate="1.2"
          :max-scale="7"
          :min-scale="0.2"
          :preview-src-list="[file.url]"
          :initial-index="4"
          fit="cover"
          class = "w-full"
        />
        <div class = "remove">
          <ElIcon class="cursor-pointer" @click="handleRemove(file,index)">
            <DeleteFilled/>
          </ElIcon>
        </div>
      </template>
      <slot name="upload"></slot>
    </el-upload>

  </el-scrollbar>
</template>

<script lang="ts" setup>
import type { UploadFile } from 'element-plus'
  import {DeleteFilled} from "@element-plus/icons-vue";

  const props : any = defineProps({
    form : {
      type : Object
    }
  })


  const handleRemove = (file : UploadFile,index : number) => {
    props?.form.fileList.splice(index,1)
  }
</script>

<style scoped lang="scss">
:deep .el-upload-list--picture-card{
  flex-wrap: nowrap;
  gap : 8px;
  .el-upload{
    display: none;
  }
  .el-upload-list__item-thumbnail{
    object-fit: cover;
  }
  .el-upload-list__item{
    border-radius: 0;
    width: 120px;
    height: 100px;
    border:none;
    margin:0;
    .remove{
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
