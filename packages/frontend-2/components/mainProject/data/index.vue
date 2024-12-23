<template>
  <div>
    <div class="page-mainData">
      <div class="flex flex-row justify-between" style="margin: 12px 0">
        <h2>数据资源</h2>
        <el-input
          v-model="search"
          style="width: 240px; height: 32px"
          placeholder="搜索"
        />
      </div>
      <div class="page-mainData-common bg-white shadow p-5 rounded-md tab">
        <h3>公共资源</h3>
        <el-tabs v-model="commonName" class="page-mainData-tabs">
          <el-tab-pane name="first">
            <template #label>
              <el-button
                :type="commonName === 'first' ? 'primary' : 'info'"
                round
                :plain="commonName !== 'first'"
              >
                EBS字典
              </el-button>
            </template>
            <el-scrollbar>
              <div
                class="w-full inline-flex flex-row flex-nowrap items-center"
                v-if="commonName === 'first'"
              >
                <MainProjectCard
                  type="ebs"
                  v-for="item in cardArr"
                  :key="item.id"
                  :data="item"
                  style="margin-bottom: 8px"
                />
              </div>
            </el-scrollbar>
          </el-tab-pane>
          <el-tab-pane name="second">
            <template #label>
              <el-button
                :type="commonName === 'second' ? 'primary' : 'info'"
                round
                :plain="commonName !== 'second'"
              >
                WBS字典
              </el-button>
            </template>
            <el-scrollbar>
              <div
                class="w-full inline-flex flex-row flex-nowrap items-center"
                v-if="commonName === 'second'"
              >
                <MainProjectCard
                  type="wbs"
                  v-for="item in wbsSmartLinkArr"
                  :key="item.id"
                  style="margin-bottom: 8px"
                  :data="item"
                />
              </div>
            </el-scrollbar>
          </el-tab-pane>
          <el-tab-pane name="third">
            <template #label>
              <el-button
                :type="commonName === 'third' ? 'primary' : 'info'"
                round
                :plain="commonName !== 'third'"
              >
                分类编码
              </el-button>
            </template>
            <el-scrollbar>
              <div
                class="w-full inline-flex flex-row flex-nowrap items-center"
                v-if="commonName === 'third'"
              >
                <MainProjectCard
                  type="code"
                  v-for="item in codeSmartLinkArr"
                  :key="item.id"
                  style="margin-bottom: 8px"
                  :data="item"
                />
              </div>
            </el-scrollbar>
          </el-tab-pane>
        </el-tabs>
      </div>
      <div class="page-mainData-privite bg-white shadow p-5 rounded-md mt-5 tab">
        <h3>专用资源</h3>
        <el-tabs v-model="priviteName" class="page-mainData-tabs">
          <el-tab-pane name="first">
            <template #label>
              <el-button
                :type="priviteName === 'first' ? 'primary' : 'info'"
                round
                :plain="priviteName !== 'first'"
              >
                EBS字典
              </el-button>
            </template>
            <div class="tab-pane-body">
              <ElAutoResizer>
                <template #default="{ height, width }">
                  <el-table :data="ebsArr" :height="height">
                    <el-table-column prop="ebsName" label="名称" width="700">
                      <template #default="scope">
                        <div
                          class="text-black"
                          style="line-height: 36px; cursor: pointer"
                          @click="editEbs(scope.row.id)"
                        >
                          <svg
                            class="icon svg-icon ebs-icon inline-block align-middle"
                            aria-hidden="true"
                            style="font-size: 24px"
                          >
                            <use xlink:href="#icon-file-ebs"></use>
                          </svg>
                          <span class="indent-2">{{ scope.row.ebsName }}</span>
                        </div>
                      </template>
                    </el-table-column>
                    <el-table-column prop="status" label="状态" width="180">
                      <template #default="scope">
                        <ElTag :type="scope.row.ebsStatus === 1 ? 'success' : 'info'">
                          {{ scope.row.ebsStatus === 1 ? '已发布' : '未发布' }}
                        </ElTag>
                      </template>
                    </el-table-column>
                    <el-table-column prop="permission" label="权限">
                      <template #default="scope">
                        <span>
                          {{
                            EbsAuthList.find((auth) => auth.value === scope.row.auth)
                              ?.label
                          }}
                        </span>
                      </template>
                    </el-table-column>
                    <el-table-column prop="modifyTime" label="更新时间" />
                    <ElTableColumn label="来源" width="180" prop="source">
                      <template #default="scope">
                        <label>
                          {{ scope.row.source === 'user' ? '用户' : 'SmartLink' }}
                        </label>
                      </template>
                    </ElTableColumn>
                    <el-table-column label="操作">
                      <template #default="scope">
                        <span
                          class="text-primary cursor-pointer mr-1"
                          @click="editEbs(scope.row.id)"
                        >
                          查看
                        </span>
                        <!-- <span class="text-primary cursor-pointer mr-1">下载</span> -->
                        <span
                          class="text-primary cursor-pointer mr-1"
                          @click="copyEbs(scope.row.id)"
                        >
                          复制引用
                        </span>
                      </template>
                    </el-table-column>
                  </el-table>
                </template>
              </ElAutoResizer>
            </div>
          </el-tab-pane>
          <el-tab-pane name="second">
            <template #label>
              <el-button
                :type="priviteName === 'second' ? 'primary' : 'info'"
                round
                :plain="priviteName !== 'second'"
              >
                WBS字典
              </el-button>
            </template>
            <div class="tab-pane-body">
              <ElAutoResizer>
                <template #default="{ height, width }">
                  <el-table :data="wbsArr" :height="height">
                    <el-table-column prop="wbsName" label="名称" width="700">
                      <template #default="scope">
                        <div
                          class="text-black"
                          style="line-height: 36px; cursor: pointer"
                          @click="editWbs(scope.row.id)"
                        >
                          <svg
                            class="icon svg-icon wbs-icon inline-block align-middle"
                            aria-hidden="true"
                            style="font-size: 24px"
                          >
                            <use xlink:href="#icon-file-wbs"></use>
                          </svg>
                          <span class="indent-2">{{ scope.row.wbsName }}</span>
                        </div>
                      </template>
                    </el-table-column>
                    <el-table-column prop="status" label="状态" width="180">
                      <template #default="scope">
                        <ElTag :type="scope.row.wbsStatus === 1 ? 'success' : 'info'">
                          {{ scope.row.wbsStatus === 1 ? '已发布' : '未发布' }}
                        </ElTag>
                      </template>
                    </el-table-column>
                    <el-table-column prop="permission" label="权限">
                      <template #default="scope">
                        <span>
                          {{
                            EbsAuthList.find((auth) => auth.value === scope.row.auth)
                              ?.label
                          }}
                        </span>
                      </template>
                    </el-table-column>
                    <el-table-column prop="modifyTime" label="更新时间" />
                    <ElTableColumn label="来源" width="180" prop="source">
                      <template #default="scope">
                        <label>
                          {{ scope.row.source === 'user' ? '用户' : 'SmartLink' }}
                        </label>
                      </template>
                    </ElTableColumn>
                    <el-table-column label="操作">
                      <template #default="scope">
                        <span
                          class="text-primary cursor-pointer mr-1"
                          @click="editWbs(scope.row.id)"
                        >
                          查看
                        </span>
                        <!-- <span class="text-primary cursor-pointer mr-1">下载</span> -->
                        <span
                          class="text-primary cursor-pointer mr-1"
                          @click="copyWbs(scope.row.id)"
                        >
                          复制引用
                        </span>
                      </template>
                    </el-table-column>
                  </el-table>
                </template>
              </ElAutoResizer>
            </div>
          </el-tab-pane>
          <el-tab-pane name="third">
            <template #label>
              <el-button
                :type="priviteName === 'third' ? 'primary' : 'info'"
                round
                :plain="priviteName !== 'third'"
              >
                分类编码
              </el-button>
            </template>
            <div class="tab-pane-body">
              <ElAutoResizer>
                <template #default="{ height, width }">
                  <ElTable :data="codeArr" :height="height">
                    <ElTableColumn prop="name" label="分类系统名称">
                      <template #default="scope">
                        <div
                          class="text-black"
                          style="line-height: 36px; cursor: pointer"
                          @click="editCode(scope.row.id)"
                        >
                          <svg
                            class="icon svg-icon wbs-icon inline-block align-middle"
                            aria-hidden="true"
                            style="font-size: 24px"
                          >
                            <use xlink:href="#icon-file-code"></use>
                          </svg>
                          <span class="indent-2">{{ scope.row.name }}</span>
                        </div>
                      </template>
                    </ElTableColumn>
                    <ElTableColumn
                      prop="version"
                      width="160"
                      label="版本"
                    ></ElTableColumn>
                    <ElTableColumn width="100" label="权限">
                      <template #default="scope">
                        {{
                          EbsAuthList.find((item) => item.value === scope.row.auth)
                            ?.label
                        }}
                      </template>
                    </ElTableColumn>
                    <ElTableColumn
                      prop="modifyUser"
                      width="260"
                      label="创建人"
                    ></ElTableColumn>
                    <ElTableColumn width="100" label="来源">
                      <template #default="scope">
                        {{
                          EbsSourceList.find((item) => item.value === scope.row.source)
                            ?.label
                        }}
                      </template>
                    </ElTableColumn>
                    <ElTableColumn label="操作" width="210" fixed="right">
                      <template #default="scope">
                        <span
                          class="text-primary cursor-pointer mr-1"
                          @click="editCode(scope.row.id)"
                        >
                          查看
                        </span>
                        <!-- <span class="text-primary cursor-pointer mr-1">下载</span> -->
                        <span
                          class="text-primary cursor-pointer mr-1"
                          @click="copyCode(scope.row.id)"
                        >
                          复制引用
                        </span>
                      </template>
                    </ElTableColumn>
                  </ElTable>
                </template>
              </ElAutoResizer>
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ClassifyCode, getClassifyCodeList } from '~~/lib/auth/services/codeSys'
import { EbsItem, getEbsList, getWbsList, WbsItem } from '~~/lib/auth/services/ebs'
import { EbsSourceList, EbsAuthList, EbsStaus } from '~~/pages/resourceSpace/enum'
import '~/assets/css/common.scss'

const router = useRouter()
import { copyInnnerEbs, copyInnerWbs } from '~~/lib/auth/services/ebs'

const editEbs = (id) => {
  router.push(`/resourceSpace/ebs/${id}?isEdit=true`)
}
const editWbs = (id) => {
  router.push(`/resourceSpace/wbs/${id}?isEdit=true`)
}
const editCode = (id) => {
  router.push(`/resourceSpace/code/${id}?isEdit=true`)
}
const copyEbs = async (id) => {
  const res = await copyInnnerEbs(id)
  ElMessage({
    type: 'success',
    message: '复制成功'
  })
  editEbs(res)
}
const copyWbs = async (id) => {
  const res = await copyInnerWbs(id)
  ElMessage({
    type: 'success',
    message: '复制成功'
  })
  editWbs(res)
}
const copyCode = async (id) => {
  const res = await copyInnnerEbs(id)
  ElMessage({
    type: 'success',
    message: '复制成功'
  })
  router.push(`/resourceSpace/ebs/${res}?isEdit=true`)
}

const search = ref<string>('')
const commonName = ref<string>('first')
const priviteName = ref<string>('first')
const ebsArr = ref<Array<EbsItem>>([])
const ebsSmartLinkArr = ref<Array<EbsItem>>([])
const wbsArr = ref<Array<WbsItem>>([])
const wbsSmartLinkArr = ref<Array<WbsItem>>([])
const codeArr = ref<Array<ClassifyCode>>([])
const codeSmartLinkArr = ref<Array<ClassifyCode>>([])
const cardArr = computed(() => {
  if (commonName.value === 'first') {
    return ebsSmartLinkArr.value
  } else if (commonName.value === 'second') {
    return wbsSmartLinkArr.value
  } else if (commonName.value === 'third') {
    return codeSmartLinkArr.value
  }
})

const loadEbs = async () => {
  const params = {
    ebsName: '',
    ebsCode: '',
    type: '',
    source: 'user',
    ebsStatus: '',
    auth: '',
    pageSize: 20,
    currentPage: 1
  }
  const res1 = await getEbsList(params)
  const res2 = await getEbsList({ ...params, source: 'SMARTLINK' })
  ebsArr.value = res1.pageEbs
  ebsSmartLinkArr.value = res2.pageEbs
}

const loadWbs = async () => {
  const params = {
    wbsName: '',
    wbsCode: '',
    type: '',
    source: 'user',
    wbsStatus: '',
    auth: '',
    pageSize: 20,
    currentPage: 1
  }
  const res1 = await getWbsList(params)
  const res2 = await getWbsList({ ...params, source: 'SMARTLINK' })
  wbsArr.value = res1.pageWbs
  wbsSmartLinkArr.value = res2.pageWbs
}

const loadCode = async () => {
  const params = {
    source: '',
    status: 'user',
    auth: '',
    name: '',
    pageSize: 20,
    currentPage: 1
  }
  const res1 = await getClassifyCodeList(params)
  const res2 = await getClassifyCodeList({ ...params, source: 'SMARTLINK' })
  codeArr.value = res1.page
  codeSmartLinkArr.value = res2.page
}

onMounted(() => {
  loadCode()
  loadEbs()
  loadWbs()
})

const tableData = [
  {
    name: 'FICM Spaces Database',
    status: 'enabled',
    version: '2014-v1.0',
    permission: '所有人',
    updatedAt: '2024.04.12',
    source: 'SmartLinks'
  },
  {
    name: '水闸类项目分类编码',
    status: 'enabled',
    version: '2014-v1.0',
    permission: '所有人',
    updatedAt: '2024.04.12',
    source: 'SmartLinks'
  },
  {
    name: '桥梁类项目分类编码',
    status: 'enabled',
    version: '2014-v1.0',
    permission: '仅自己',
    updatedAt: '2024.04.12',
    source: 'SmartLinks'
  },
  {
    name: '住宅类项目分类编码',
    status: 'disabled',
    version: '2014-v1.0',
    permission: '仅自己',
    updatedAt: '2024.04.12',
    source: 'SmartLinks'
  },
  {
    name: '商场类项目分类编码',
    status: 'enabled',
    version: '2014-v1.0',
    permission: '所有人',
    updatedAt: '2024.04.12',
    source: 'SmartLinks'
  },
  {
    name: 'FICM Spaces Database',
    status: 'enabled',
    version: '2014-v1.0',
    permission: '所有人',
    updatedAt: '2024.04.12',
    source: 'SmartLinks'
  },
  {
    name: 'ASTM E1557-Uniformat II',
    status: 'enabled',
    version: '2014-v1.0',
    permission: '所有人',
    updatedAt: '2024.04.12',
    source: 'SmartLinks'
  },
  {
    name: 'IFC4_ADD2_C1',
    status: 'enabled',
    version: '2014-v1.0',
    permission: '所有人',
    updatedAt: '2024.04.12',
    source: 'SmartLinks'
  },
  {
    name: 'FICM Spaces Database',
    status: 'enabled',
    version: '2014-v1.0',
    permission: '所有人',
    updatedAt: '2024.04.12',
    source: 'SmartLinks'
  },
  {
    name: 'FICM Spaces Database',
    status: 'disabled',
    version: '2014-v1.0',
    permission: '所有人',
    updatedAt: '2024.04.12',
    source: 'SmartLinks'
  },
  {
    name: 'FICM Spaces Database',
    status: 'enabled',
    version: '2014-v1.0',
    permission: '所有人',
    updatedAt: '2024.04.12',
    source: 'SmartLinks'
  },
  {
    name: 'FICM Spaces Database',
    status: 'enabled',
    version: '2014-v1.0',
    permission: '所有人',
    updatedAt: '2024.04.12',
    source: 'SmartLinks'
  }
]

const handleClick = (scope: any) => {
  console.log('scope:', scope)
}
</script>

<style scoped lang="scss">
.page-mainData {
  padding-left: 12px;
  h2 {
    font-size: 24px;
    font-weight: 700;
    line-height: 32px;
    text-align: left;
    color: var(--text-1, #1d2129);
  }
  h3 {
    font-size: 20px;
    font-weight: 600;
    line-height: 24px;
    text-align: left;
    color: var(--text-1, #1d2129);
  }
  .tab-pane-body {
    height: 100%;
  }
  &-common {
    height: 300px;
  }
  &-privite {
    height: calc(100vh - 450px);
  }
  .page-mainData-tabs {
    height: calc(100% - 24px);

    :deep {
      .el-tabs__active-bar {
        display: none;
      }
      .el-tabs__nav-scroll {
        padding-left: 0;

        .el-tabs__item {
          padding: 0;
          margin-right: 20px;
        }
      }
      .el-tab-pane {
        height: 100%;
      }
    }
  }
  :deep(&-tabs) {
    .el-tabs__nav-scroll {
      .el-tabs__active-bar {
        display: none;
      }
    }
    .el-tabs__nav-wrap::after {
      display: none;
    }
  }
}
</style>
