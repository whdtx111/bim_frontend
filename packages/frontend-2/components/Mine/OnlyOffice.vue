<template>
  <div style="height: 100%; margin: 0">
    <div id="placeholder"></div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
const {
  public: { SMARTLINK_ONLYOFFICE, SMARTLINK_MINIO }
} = useRuntimeConfig()

const props = defineProps({
  url: {
    type: String,
    required: true
  }
})
const {
  public: { IS_DEV }
} = useRuntimeConfig()

// 函数来加载外部脚本
function loadScript(src: string) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.type = 'text/javascript'
    script.src = src
    script.async = true
    script.onload = resolve
    script.onerror = reject
    document.head.appendChild(script)
  })
}
function getPathFromUrl(url: string) {
  const parsedUrl = new URL(url)
  return parsedUrl.pathname
}
function getTitle(url: string) {
  // 使用正则表达式匹配最后一个斜杠后的文件名
  const reg = /[^/]+$/
  const title = url.match(reg)?.[0] || ''
  return title
}
// 获取当前域名并替换端口
function getOnlyOfficeUrl() {
  if (IS_DEV) {
    return SMARTLINK_ONLYOFFICE
  }
  const currentHost = window.location.hostname
  return `http://${currentHost}:8202`
}
// 初始化文档编辑器的函数
function initDocEditor() {
  const url = IS_DEV ? SMARTLINK_MINIO + getPathFromUrl(props.url) : props.url
  const fileName = getTitle(props.url)
  const title = getTitle(props.url)
  const mode = 'view'
  const key = `${Math.floor(Math.random() * 100000)}`.padEnd(5, '0')
  const userId = -1
  const userName = '%E4%B9%8C%E9%B8%A6'
  const fileType = title.substr(title.lastIndexOf('.') + 1)

  const documentTypeDict: { [key: string]: string } = {
    doc: 'text',
    docx: 'text',
    docm: 'text',
    dot: 'text',
    dotx: 'text',
    dotm: 'text',
    odt: 'text',
    fodt: 'text',
    ott: 'text',
    rtf: 'text',
    txt: 'text',
    html: 'text',
    htm: 'text',
    mht: 'text',
    pdf: 'text',
    djvu: 'text',
    fb2: 'text',
    epub: 'text',
    xps: 'text',
    xls: 'spreadsheet',
    xlsx: 'spreadsheet',
    xlsm: 'spreadsheet',
    xlt: 'spreadsheet',
    xltx: 'spreadsheet',
    xltm: 'spreadsheet',
    ods: 'spreadsheet',
    fods: 'spreadsheet',
    ots: 'spreadsheet',
    csv: 'spreadsheet'
  }

  const config = {
    type: 'embedded',
    documentType: documentTypeDict[fileType], //spreadsheet  text
    document: {
      title: fileName,
      url,
      fileType, //xlsx、docx
      key
    },
    editorConfig: {
      autosave: false,
      mode, //view、edit
      // callbackUrl: `${window.location.origin}/onlyOffice/save?fileName=${fileName}&saveUrl=${title}`,
      user: {
        id: userId,
        name: userName
      },
      customization: {
        showBottomPanel: true, // 显示底部面板
        forcesave: 'true'
      },
      lang: 'zh-CN'
    }
  }

  if (window.DocsAPI) {
    new DocsAPI.DocEditor('placeholder', config)
  } else {
    console.error('DocsAPI is not loaded')
  }
}

// 组件挂载后执行的逻辑
onMounted(async () => {
  // 添加外部脚本并等待加载完成
  await loadScript(getOnlyOfficeUrl() + '/web-apps/apps/api/documents/api.js')

  // 初始化文档编辑器
  initDocEditor()
})
</script>

<style scoped>
/* 添加你的样式 */
</style>
