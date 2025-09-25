<template>
  <ClientOnly>
    <ElDialog
      v-model="getVisible"
      v-loading="loading"
      append-to-body
      align-center
      :show-close="false"
      class="page-dialog-relation"
      @close="closeDialog"
      @open="openDialog"
    >
      <template #header>
        <div class="page-dialog-relation-title">
          批量关联文件
          <ElIcon class="float-right cursor-pointer" @click="closeDialog">
            <Close />
          </ElIcon>
        </div>
      </template>
      <h3 class="py-3">多文件和模型挂接</h3>
      <div class="flex flex-row flex-nowrap items-center">
        <div class="w-[250px] h-[320px] border rounded-md flex flex-col">
          <div
            class="w-full bg-slate-100 rounded-t-md border-b px-3 flex justify-between items-center"
          >
            <div>
              <ElCheckbox
                v-model="checkAllFile"
                :indeterminate="isFileIndeterminate"
                size="default"
              >
                <span style="font-size: 14px">其他文件</span>
              </ElCheckbox>
            </div>
            <div class="inline-block vertical-middle">
              <span>{{ fileCount }}</span>
            </div>
          </div>
          <ElScrollbar>
            <div class="grow p-3">
              <div v-if="files.length">
                <div v-for="file in files" :key="file.id" :title="file.name">
                  <ElCheckbox
                    v-model="file.checked"
                    size="default"
                    @change="handleCheckFileChange"
                  >
                    <div class="w-[160px] truncate">
                      <span style="font-size: 14px">{{ file.name }}</span>
                    </div>
                  </ElCheckbox>
                </div>
              </div>
              <div v-else class="text-center">
                <span class="text-center">暂无文件</span>
              </div>
            </div>
          </ElScrollbar>
        </div>
        <div class="mx-8">
          <ElButton type="primary" size="default" class="mb-5" @click="handleRelation">
            关联
          </ElButton>
        </div>
        <div class="w-[250px] h-[320px] border rounded-md flex flex-col">
          <div
            class="w-full bg-slate-100 rounded-t-md border-b px-3 flex justify-between items-center"
          >
            <div>
              <ElCheckbox
                v-model="checkAllModel"
                :indeterminate="isModelIndeterminate"
                size="default"
              >
                <span style="font-size: 14px">模型文件</span>
              </ElCheckbox>
            </div>
            <div>
              <span>{{ modelCount }}</span>
            </div>
          </div>
          <ElScrollbar>
            <div class="grow p-3">
              <div v-if="models.length">
                <div
                  v-for="(model, modelIndex) in models"
                  :key="model.id"
                  class="flex justify-between items-center"
                >
                  <div>
                    <ElCheckbox
                      v-model="model.checked"
                      size="default"
                      @change="handleCheckModelChange"
                    >
                      <div class="w-[160px] truncate" :title="model.name">
                        <span style="font-size: 14px">{{ model.name }}</span>
                      </div>
                    </ElCheckbox>
                  </div>
                  <div v-if="model?.relation?.length">
                    <ElTooltip placement="right" effect="light" trigger="click">
                      <template #content>
                        <div
                          v-for="(item, index) in model.relation"
                          :key="item.fileId"
                          class="bg-slate-200 px-3 py-1 my-1 rounded flex items-center"
                        >
                          <span>{{ item.name }}</span>
                          <i
                            class="iconfont icon-guanbi pl-1 cursor-pointer hover:text-primary"
                            @click="handleRemoveBinding(item, modelIndex, index)"
                          ></i>
                        </div>
                      </template>
                      <span
                        class="inline-block rounded-full bg-slate-200 w-5 h-5 text-center hover:bg-blue-500 hover:text-white cursor-pointer"
                      >
                        {{ model.relation?.length }}
                      </span>
                    </ElTooltip>
                  </div>
                </div>
              </div>
              <div v-else class="text-center">
                <span class="text-center">暂无文件</span>
              </div>
            </div>
          </ElScrollbar>
        </div>
      </div>
    </ElDialog>
  </ClientOnly>
</template>
<script setup lang="ts">
import '~~/assets/css/dialog/relation.scss'
import { FetchService, replaceMinioUrls } from '~~/lib/server/fetch/service'
import { dwgList } from '~~/lib/auth/services/model'

interface Option {
  id: string | number
  name: string
  checked: boolean
  relation?: { fileId: string; name: string }[]
}

const emit = defineEmits<{
  (e: 'update:relationVisible', val: boolean): void
}>()
const props = defineProps<{
  relationVisible: boolean
  project: any
  model: any
}>()

const { $eventBus } = useNuxtApp()
const fetchService = new FetchService()
const route = useRoute()

console.log('relation props:', props)

const files = ref<Option[]>([])

const models = ref<Option[]>([])

const checkAllFile = ref<boolean>(false)
const isFileIndeterminate = ref<boolean>(false)
const checkAllModel = ref<boolean>(false)
const loading = ref<boolean>(false)
const isModelIndeterminate = ref<boolean>(false)

const modelCheckedCount = ref(0),
  fileCheckedCount = ref(0)

const init = async () => {
  const dwgRes = await dwgList({ projectId: projectId.value })
  const dwgs =
    dwgRes.code === 200
      ? dwgRes.data.map((one) => {
          return {
            id: one.id,
            name: one.name,
            mapId: one.mapId,
            objectId: one.objectId
          }
        })
      : []
  fetchService
    .get('/sp/modelMain/getAllStreamFiles.do', {
      streamId: projectId.value || ''
    })
    .then((res: any) => {
      if (res.code === 200) {
        replaceMinioUrls(res.data)
        models.value =
          props.model?.items.map((item: any) => {
            const model = { ...item }
            model.checked = false
            model.relation = []
            res.data.forEach((file: any) => {
              file.objectId?.map((id: any) => {
                if (model.id === id) {
                  // model.checked = true;
                  model.relation.push({ fileId: file.id, name: file.name })
                }
              })
            })
            dwgs.forEach((file: any) => {
              file.objectId?.map((id: any) => {
                if (model.id === id) {
                  // model.checked = true;
                  model.relation.push({
                    fileId: file.id,
                    name: file.name,
                    mapId: file.mapId
                  })
                }
              })
            })
            return model
          }) || []
        files.value = []
        res.data.map((item: any) => {
          const data = { ...item }
          data.checked = false
          files.value.push(data)
        })
        dwgs.map((item: any) => {
          const data = { ...item }
          data.checked = false
          files.value.push(data)
        })
        handleCheckModelChange(true)
        handleCheckFileChange(true)
      } else {
        ElMessage({
          type: 'error',
          message: res.msg || '服务器异常，请联系网站管理员'
        })
      }
    })
}

const handleCheckModelChange = (val: boolean) => {
  const len = models.value.length
  let sum = 0
  modelCheckedCount.value = 0
  models.value.map((item) => {
    if (item.checked) {
      ++sum
    }
  })
  modelCheckedCount.value = sum
  if (modelCheckedCount.value === 0) {
    checkAllModel.value = false
    isModelIndeterminate.value = false
  }
  if (len === modelCheckedCount.value) {
    checkAllModel.value = true
    isModelIndeterminate.value = false
  }
  if (len > modelCheckedCount.value && modelCheckedCount.value > 0) {
    isModelIndeterminate.value = true
  }
}

const handleCheckFileChange = (val: boolean) => {
  const len = files.value.length
  let sum = 0
  fileCheckedCount.value = 0
  files.value.map((item) => {
    if (item.checked) {
      ++sum
    }
  })
  fileCheckedCount.value = sum
  if (fileCheckedCount.value === 0) {
    checkAllFile.value = false
    isFileIndeterminate.value = false
  }
  if (len === fileCheckedCount.value) {
    checkAllFile.value = true
    isFileIndeterminate.value = false
  }
  if (len > fileCheckedCount.value && fileCheckedCount.value > 0) {
    isFileIndeterminate.value = true
  }
}

const fetchPromise = async (obj: {
  id: string
  objectId: string[]
  mapId?: string
}): Promise<Object> => {
  const linkUrl = obj.mapId
    ? '/sp/dwg/linkObjects.do'
    : '/sp/modelMain/linkObjects.do'

  try {
    const res: any = await fetchService.bodyPost(linkUrl, {
      id: obj.id,
      objectId: obj.objectId
    })
    
    if (res.code === 200) {
      // 如果是 DWG 关联，清除 Redis 缓存并刷新列表
      if (obj.mapId) {
        const streamId = projectId.value
        await fetchService.delete(`/bff/psql/drawings/cache/${streamId}`)
        // 触发图纸列表刷新，保持当前过滤器设置
        ;($eventBus as any).emit('dacp-drawing-refresh')
      }
      return res.data
    } else {
      ElMessage({
        type: 'error',
        message: res.msg || '服务错误，请联系网站管理员'
      })
      throw new Error(res.msg || '服务错误')
    }
  } catch (err: any) {
    throw err
  }
}

const handleRelation = () => {
  // console.log('models:', models, 'files:', files);
  const checkedModels = models.value
    .filter((item: any) => {
      return item.checked === true
    })
    .map((item: any) => {
      return item.id
    })
  // console.log('checkedModels:', checkedModels);
  const linkRequest: { id: string; objectId: string[]; mapId?: string }[] = []
  files.value.map((item: any) => {
    const objectId = item.objectId
    const set = new Set([...objectId, ...checkedModels])
    if (item.checked === true) {
      linkRequest.push({
        id: item.id,
        objectId: [...set],
        ...(item.mapId ? { mapId: item.mapId } : {})
      })
    }
    return item
  })
  console.log('linkRequest:', linkRequest)

  Promise.all(linkRequest.map((item: any) => fetchPromise(item))).then(
    async (res: any) => {
      console.log('res:', res)
      ;($eventBus as any).emit('dacp-update')
      await init()
    }
  )
}

const handleRemoveBinding = async (item: any, modelIndex: number, index: number) => {
  console.log('item:', item, 'model:', models.value[modelIndex])
  const model = models.value[modelIndex] || {}
  const fileId = item.fileId
  const file =
    files.value.filter((item: any) => {
      return item.id === fileId
    })?.[0] || {}

  console.log('file:', file)
  const objectId = file?.objectId?.filter((item: any) => {
    return item !== model.id
  })
  const linkUrl = item.mapId ? '/sp/dwg/linkObjects.do' : '/sp/modelMain/linkObjects.do'
  
  try {
    const res: any = await fetchService.bodyPost(linkUrl, { id: fileId, objectId })
    console.log('link res:', res)
    if (res.code === 200) {
      // 如果是 DWG 关联，清除 Redis 缓存并刷新列表
      if (item.mapId) {
        const streamId = projectId.value
        await fetchService.delete(`/bff/psql/drawings/cache/${streamId}`)
        // 触发图纸列表刷新，保持当前过滤器设置
        ;($eventBus as any).emit('dacp-drawing-refresh')
      }
      await init()
      ;($eventBus as any).emit('dacp-update')
    } else {
      ElMessage({
        type: 'error',
        message: res.msg || '服务器异常，请联系网站管理员'
      })
    }
  } catch (error) {
    ElMessage({
      type: 'error',
      message: '服务器异常，请联系网站管理员'
    })
  }
}

const closeDialog = () => {
  emit('update:relationVisible', false)
  loading.value = false
  checkAllFile.value = false
  checkAllModel.value = false
}

const openDialog = async () => {
  await init()
}

watch(checkAllFile, (newVal) => {
  if (newVal === true) {
    fileCheckedCount.value = files.value.length
  } else if (newVal === false) {
    fileCheckedCount.value = 0
  }
  isFileIndeterminate.value = false
  files.value.map((item) => {
    item.checked = newVal
  })
})

watch(checkAllModel, (newVal) => {
  if (newVal === true) {
    modelCheckedCount.value = models.value.length
  } else if (newVal === false) {
    modelCheckedCount.value = 0
  }
  isModelIndeterminate.value = false
  models.value.map((item) => {
    item.checked = newVal
  })
})

const getVisible = computed(() => props.relationVisible)
const projectId = computed(() => route.params.id as string)

const modelCount = computed(() => `${modelCheckedCount.value}/${models.value.length}`)
const fileCount = computed(() => `${fileCheckedCount.value}/${files.value.length}`)

onMounted(async () => {
  await init()
  // files.value = [
  //     { id: 1, name: '结构.dwg', checked: false },
  //     { id: 2, name: '长沙涌水闸.dwg', checked: false },
  //     { id: 3, name: '桩基础工程量.xlsx', checked: false },
  //     { id: 4, name: '长沙涌水闸平面布置图.pdf', checked: false },
  //     { id: 5, name: '堤防工程-长沙涌水闸.rvt', checked: false },
  //     { id: 6, name: '水闸底板属性表.xlsx', checked: false },
  //     { id: 7, name: '主模型图纸打包.zip', checked: false },
  //     { id: 8, name: '水闸WBS编码.xlsx', checked: false },
  //     { id: 9, name: '水闸EBS编码.xlsx', checked: false }
  // ];
  // models.value = [
  //     { id: 1, name: '主模型', checked: false, relation: ['文件1', '文件2', '文件3'] },
  //     { id: 2, name: '子模型1', checked: false ,relation: ['文件1', '文件2', '文件3', '文件4', '文件5'] },
  //     { id: 3, name: '子模型2', checked: false, relation: ['文件1', '文件2'] },
  //     { id: 4, name: '子模型3', checked: false, relation: [] },
  //     { id: 5, name: '子模型4', checked: false, relation: ['文件1', '文件2', '文件3'] },
  //     { id: 6, name: '子模型5', checked: false, relation: [] },
  //     { id: 7, name: '子模型6', checked: false, relation: ['文件1', '文件2', '文件3', '文件4', '文件5', '文件6', '文件7', '文件8'] },
  //     { id: 8, name: '子模型7', checked: false, relation: [] },
  //     { id: 9, name: '子模型8', checked: false, relation: [] }
  // ]
})
</script>
