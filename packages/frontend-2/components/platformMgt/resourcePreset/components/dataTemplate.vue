<template>
  <div class="data-mgt">
    <el-tabs
      tab-position="left"
      style="width: 100%"
      class="demo-tabs"
      v-model="activeTab"
    >
      <el-tab-pane label="BOM基础模板" name="bom">
        <div class="bom-content content">
          <el-alert
            title="为数据模板下此类型表单预置模板"
            type="info"
            style="width: 100%"
            :closable="false"
            show-icon
          />
          <div class="order-title">
            <div class="order">1</div>
            <div class="title">生产制造BOM模板</div>
          </div>
          <el-upload
            v-model:file-list="bomFile1List"
            class="upload-demo"
            accept=".xls, .xlsx,"
            :limit="1"
            action="https://run.mocky.io/v3/9d059bf9-4660-45f2-925d-ce80ad6c4d15"
          >
            <el-button size="default">
              <el-icon class="el-icon--right"><Upload /></el-icon>
              上传Excel数据模板
            </el-button>
            <template #tip>
              <div class="el-upload__tip text-red">支持XLS、XLSX格式，仅可上传</div>
            </template>
            <template #file="{ file, index }">
              <div class="flex flex-start" style="align-items: center">
                <svg class="icon svg-icon" aria-hidden="true" style="font-size: 32px">
                  <use xlink:href="#icon-file-xls"></use>
                </svg>
                {{ file.name }}
              </div>
            </template>
          </el-upload>
          <div class="order-title" style="margin-top: 65px">
            <div class="order">2</div>
            <div class="title">现场安装BOM模板</div>
          </div>
          <el-upload
            v-model:file-list="bomFile2List"
            class="upload-demo"
            accept=".xls, .xlsx,"
            :limit="1"
            action="https://run.mocky.io/v3/9d059bf9-4660-45f2-925d-ce80ad6c4d15"
          >
            <el-button size="default">
              <el-icon class="el-icon--right"><Upload /></el-icon>
              上传Excel数据模板
            </el-button>
            <template #tip>
              <div class="el-upload__tip text-red">支持XLS、XLSX格式，仅可上传</div>
            </template>
            <template #file="{ file, index }">
              <div class="flex flex-start" style="align-items: center">
                <svg class="icon svg-icon" aria-hidden="true" style="font-size: 32px">
                  <use xlink:href="#icon-file-xls"></use>
                </svg>
                {{ file.name }}
              </div>
            </template>
          </el-upload>
        </div>
      </el-tab-pane>
      <el-tab-pane label="通用项目模板" name="general">
        <div class="content">
          <el-alert
            title="【通用项目模板】为数据模板下所有用户可以看到和使用的预置模板"
            type="info"
            style="width: 100%"
            :closable="false"
            show-icon
          />
        </div>
      </el-tab-pane>
      <el-tab-pane label="指定项目模板" name="appoint">指定项目模板</el-tab-pane>
    </el-tabs>
  </div>
</template>

<script lang="ts" setup>
import { UploadInstance, UploadUserFile } from 'element-plus'

interface Tab {
  label: string
  value: string
}
const uploadVisible = ref<boolean>(false)
const activeTab = ref<string>('bom')
const bomFile1List = ref<UploadUserFile[]>([])
const bomFile2List = ref<UploadUserFile[]>([])
const bomUploadRef1 = ref<UploadInstance>()
const bomUploadRef2 = ref<UploadInstance>()

const handleBom1FilesChange = async (file: any) => {
  const formData = new FormData()
  formData.append('file', file.file)
  fetch('/wbe/sp/backend/uploadWbs.do', {
    method: 'POST',
    body: formData
  }).then((res: any) => {
    if (res.ok === true) {
      ElMessage({
        type: 'success',
        message: '文件上传成功'
      })
    }
  })
}
</script>

<style lang="scss" scoped>
.data-mgt {
  height: 100%;
  display: flex;

  .demo-tabs {
    .el-tabs__content {
      padding: 32px;
      color: #6b778c;
      font-size: 32px;
      font-weight: 600;
      flex: 1;
    }

    .is-left {
      white-space: nowrap;
    }

    .content {
      height: 100%;
      width: 100%;
      padding: 20px;
    }

    .bom-content {
      height: 100%;
      width: 100%;
      padding: 20px;

      .order-title {
        display: flex;
        justify-content: flex-start;
        align-items: center;
        margin: 25px 0;

        .order {
          display: flex;
          width: 32px;
          height: 32px;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 10px;
          border: 2px solid var(---gray-4, #d0d5dd);
          background: var(---gray-2, #f2f4f7);
        }

        .title {
          margin-left: 8px;
          color: var(---gray-10, #0c111d);
          font-family: 'Source Han Sans CN';
          font-size: 14px;
          font-style: normal;
          font-weight: 500;
          line-height: 22px; /* 157.143% */
        }
      }
    }
  }

  .el-tabs--right .el-tabs__content,
  .el-tabs--left .el-tabs__content {
    height: 100%;
  }

  .content {
    flex: 1;
    display: flex;
    flex-direction: column;
    height: 100%;

    .operation-area {
      display: flex;
      justify-content: flex-start;
      margin-bottom: 10px;
      padding-top: 12px;
    }

    .table {
      height: calc(100% - 48px);
    }
  }
}
</style>
