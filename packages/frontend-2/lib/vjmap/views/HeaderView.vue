<template>
  <div class="headerWarpper">
    <ElBreadcrumb separator="/">
      <ElBreadcrumbItem :to="{ path: '/' }">唯杰地图云端图纸管理平台</ElBreadcrumbItem>
      <ElBreadcrumbItem v-if="app.curMapId">
        {{
          app.curMapId +
          app.getVerInfo(' / ') +
          (app.curWorkspace ? `  [工作区: ${app.getWorkSpaceShowName()}]` : '')
        }}
      </ElBreadcrumbItem>
    </ElBreadcrumb>
    <div class="headercontent">
      <ElRow class="el-menu-bar">
        <ElButton color="#238E96" style="color: white" @click="gotoVisual">
          唯杰地图可视化平台
        </ElButton>
        <ElButton color="#626aef" style="color: white" @click="contractDownload">
          下载此工程示例源码
        </ElButton>
        <ElButton
          type="primary"
          :icon="Help"
          onclick="window.open('https://vjmap.com/guide/','_blank')"
        >
          帮助文档
        </ElButton>
        <ElButton type="success" :icon="Setting" @click="router.push('/setting')">
          设置
        </ElButton>
      </ElRow>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Help, Setting } from '@element-plus/icons-vue'
import { useAppStore } from '#vjmap/store/app'
import { useRouter } from 'vue-router'
import Contract from '#vjmap/views/Dialog/contract.vue'
import { dialog } from '#vjmap/lib/dialog'
const app = useAppStore()
const router = useRouter()

const contractDownload = async () => {
  await dialog({
    is: Contract,
    props: {},
    showBtn: false
  })
}

const gotoVisual = () => {
  let href = window.location.origin + window.location.pathname
  if (href.indexOf('cloud') >= 0) {
    href = href.replace('cloud', 'visual')
  } else {
    href = 'https://vjmap.com/app/visual/'
  }
  window.open(href, '_blank')
}
</script>

<style>
.el-breadcrumb {
  font-size: 20px !important;
  line-height: 40px !important;
}
.headerWarpper {
  display: flex;
  width: 100%;
  flex-flow: row nowrap;
  justify-content: space-between;
}
.headercontent {
  line-height: 40px;
  width: 800px;
}

.el-menu-bar {
  justify-content: flex-end;
  height: 40px;
  align-items: center;
}

.el-header {
  --el-header-height: 40px !important;
}
</style>
