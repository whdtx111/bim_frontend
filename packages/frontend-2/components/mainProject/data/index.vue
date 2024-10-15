<template>
  <div>
    <div class="page-mainData px-5">
      <div class="flex flex-row justify-between my-5">
        <h2>数据资源</h2>
        <el-input
          v-model="search"
          style="width: 240px; height: 32px"
          placeholder="搜索"
        />
      </div>
      <div class="page-mainData-common bg-white shadow p-5 rounded-md">
        <h3>公共资源</h3>
        <el-tabs v-model="commonName" class="page-mainData-tabs">
          <el-tab-pane name="first">
            <template #label>
              <el-button :type="commonName === 'first' ? 'primary' : 'info'" round>
                EBS字典
              </el-button>
            </template>
            <div
              class="w-full overflow-x-scroll inline-flex flex-row flex-nowrap items-center"
              v-if="commonName === 'first'"
            >
              <MainProjectCard
                type="ebs"
                v-for="item in cardArr"
                :key="item.id"
                :data="item"
              />
            </div>
          </el-tab-pane>
          <el-tab-pane name="second">
            <template #label>
              <el-button :type="commonName === 'second' ? 'primary' : 'info'" round>
                WBS字典
              </el-button>
            </template>
            <div
              class="w-full overflow-x-scroll flex flex-row flex-nowrap items-center"
              v-if="commonName === 'second'"
            >
              <MainProjectCard
                type="wbs"
                v-for="item in wbsArr"
                :key="item.id"
                :data="item"
              />
            </div>
          </el-tab-pane>
          <el-tab-pane name="third">
            <template #label>
              <el-button :type="commonName === 'third' ? 'primary' : 'info'" round>
                分类编码
              </el-button>
            </template>
            <div
              class="w-full overflow-x-scroll flex flex-row flex-nowrap items-center"
              v-if="commonName === 'third'"
            >
              <MainProjectCard
                type="code"
                v-for="item in codeArr"
                :key="item.id"
                :data="item"
              />
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>
      <div class="page-mainData-privite bg-white shadow p-5 rounded-md mt-5">
        <h3>专用资源</h3>
        <el-tabs v-model="priviteName" class="page-mainData-tabs">
          <el-tab-pane name="first">
            <template #label>
              <el-button :type="priviteName === 'first' ? 'primary' : 'info'" round>
                EBS字典
              </el-button>
            </template>
            <el-table
              :data="tableData"
              style="width: 100%; height: 330px; overflow-y: scroll"
            >
              <el-table-column prop="name" label="名称" width="700">
                <template #default="scope">
                  <div class="text-black">
                    <svg
                      class="inline-block align-middle icon"
                      aria-hidden="true"
                      style="font-size: 24px"
                    >
                      <use xlink:href="#icon-file-code"></use>
                    </svg>
                    <span class="indent-2">{{ scope.row.name }}</span>
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="status" label="状态" width="180">
                <template #default="scope">
                  <el-button type="primary" plain v-if="scope.row.status === 'enabled'">
                    启用
                  </el-button>
                  <el-button type="danger" plain v-if="scope.row.status === 'disabled'">
                    停用
                  </el-button>
                </template>
              </el-table-column>
              <el-table-column prop="version" label="版本" />
              <el-table-column prop="permission" label="权限" />
              <el-table-column prop="updatedAt" label="更新时间" />
              <el-table-column prop="source" label="来源" />
              <el-table-column label="操作">
                <template #default>
                  <span class="text-primary cursor-pointer mr-1">查看</span>
                  <span class="text-primary cursor-pointer mr-1">下载</span>
                  <span class="text-primary cursor-pointer mr-1">引用</span>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>
          <el-tab-pane name="second">
            <template #label>
              <el-button :type="priviteName === 'second' ? 'primary' : 'info'" round>
                WBS字典
              </el-button>
            </template>
            WBS字典
          </el-tab-pane>
          <el-tab-pane name="third">
            <template #label>
              <el-button :type="priviteName === 'third' ? 'primary' : 'info'" round>
                分类编码
              </el-button>
            </template>
            分类编码
          </el-tab-pane>
        </el-tabs>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ClassifyCode, getClassifyCodeList } from '~~/lib/auth/services/codeSys'
import { EbsItem, getEbsList, getWbsList, WbsItem } from '~~/lib/auth/services/ebs'
const search = ref<string>('')
const commonName = ref<string>('first')
const priviteName = ref<string>('first')
const ebsArr = ref<Array<EbsItem>>([])
const wbsArr = ref<Array<WbsItem>>([])
const codeArr = ref<Array<ClassifyCode>>([])
const cardArr = computed(() => {
  if (commonName.value === 'first') {
    return ebsArr.value
  } else if (commonName.value === 'second') {
    return wbsArr.value
  } else if (commonName.value === 'third') {
    return codeArr.value
  }
})

const loadEbs = async () => {
  const params = {
    ebsName: '',
    ebsCode: '',
    type: '',
    source: '',
    ebsStatus: '',
    auth: '',
    pageSize: 20,
    currentPage: 1
  }
  const res = await getEbsList(params)
  ebsArr.value = res.pageEbs
}

const loadWbs = async () => {
  const params = {
    wbsName: '',
    wbsCode: '',
    type: '',
    source: '',
    wbsStatus: '',
    auth: '',
    pageSize: 20,
    currentPage: 1
  }
  const res = await getWbsList(params)
  wbsArr.value = res.pageWbs
}

const loadCode = async () => {
  const params = {
    source: '',
    status: '',
    auth: '',
    name: '',
    pageSize: 20,
    currentPage: 1
  }
  const res = await getClassifyCodeList(params)
  codeArr.value = res.page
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

<style scoped>
.page-mainData {
  h2 {
    font-size: 24px;
    font-weight: 700;
    line-height: 32px;
    text-align: left;
    color: var(--text-1, #1d2129);
  }
  &-common {
    height: 33vh;
  }
  &-privite {
    height: 48vh;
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
