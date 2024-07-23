<template>
    <div class="h-full">
        <div style="height: 56px;"></div>
        <div style="height: calc(100% - 56px);">
            <div class="p-3 mt-1 flex flex-row flex-nowrap justify-between items-center bg-white text-black">
                <div class="flex items-center">
                    <i
                        class="iconfont icon-arrow-narrow-left cursor-pointer"
                        style="font-size: 24px;"
                        @click="handleRoute"
                    >
                    </i>
                    <span
                        class="text-lg font-semibold ml-2 "
                        style="font-size: 24px;"
                    >
                        模板元数据表
                    </span>
                    <span class = "pl-2 cursor-pointer">
                      <ElPopover title="说明-有模型情况" width = "200" v-if = "model?.previewUrl">
                          <template #reference>
                            <svg class="icon svg-icon text-2xl" aria-hidden="true">
                              <use xlink:href="#icon-doubt-circle"></use>
                            </svg>
                          </template>
                          <div class = "flex flex-col gap-1">
                            <div>1.创建选择数据模板</div>
                            <div>2.关联构件与WBS部位</div>
                            <div>3.选择属性集与WBS绑定</div>
                          </div>
                      </ElPopover>
                      <ElPopover title="说明-无模型情况" width = "200" v-else>
                          <template #reference>
                             <svg class="icon svg-icon text-2xl" aria-hidden="true">
                              <use xlink:href="#icon-doubt-circle"></use>
                            </svg>
                          </template>
                          <div class = "flex flex-col gap-1">
                            <div>1.创建选择数据模板</div>
                            <div>2.选择属性集与WBS绑定</div>
                            <div>3.下载模板用于指导建模</div>
                          </div>
                      </ElPopover>
                    </span>
                    <span
                        class="inline-block px-2 py-1 rounded ml-3"
                        :class = "model?.previewUrl ? 'with-model' : 'no-model'"
                        v-if="model"
                    >
                        <i class="iconfont icon-moxingchakan"></i>
                        <span class="pl-1 truncate">{{ model?.name }}</span>
                    </span>
                </div>
                <div>
                    <span class="pr-3 hover:text-primary cursor-pointer" @click="handleRequest">
                        <i class="iconfont icon-tongbu align-middle" style="font-size: 24px;"></i>
                        <span class="pl-1" style="font-size: 16px;">同步数据</span>
                    </span>
                    <span class="pr-3 hover:text-primary cursor-pointer">
                        <i class="iconfont icon-wenjian-daoru align-middle" style="font-size: 24px;"></i>
                        <span class="pl-1" style="font-size: 16px;">导入</span>
                    </span>
                    <span class="pr-3 hover:text-primary cursor-pointer" @click="handleDownload">
                        <i class="iconfont icon-download-cloud align-middle" style="font-size: 24px;"></i>
                        <span class="pl-1" style="font-size: 16px;">下载</span>
                    </span>
                    <span class="pr-3 hover:text-primary cursor-pointer" @click="copyUrl">
                        <i class="iconfont icon-fenxiang-m align-middle" style="font-size: 24px;"></i>
                        <span class="pl-1" style="font-size: 16px;">分享</span>
                    </span>
                </div>
            </div>
            <div class="w-full page-template relative flex flex-row flex-nowrap" style="margin-top: 2px;">
                <div class="flex flex-col flex-nowrap h-full">
                    <MineTab
                        :tabs="tabs"
                        :active="activeName"
                        @tab-change="handleTabChange"
                        >
                        <div v-show="activeName === 'first'" style="height: calc(100% - 52px);">
                            <TemplateMenu />
                        </div>
                        <div v-show="activeName === 'second'" style="height: calc(100% - 52px);">
                            <TemplateResolve @part-collapse="handlePartCollapse" />
                        </div>
                    </MineTab>
                </div>
                <Transition name="fade">
                    <div class="w-[20%] max-w-[320px] shrink-0 h-full" v-if="isPartShow">
                        <TemplatePart
                            class="w-full bg-white h-full"
                            @part-show="handlePartShow"
                            @prop-show="handlePropShow"
                            @put-prop-show="handlePutPropShow"
                            />
                    </div>
                </Transition>
                <MineTableNew :style="{ 'width': '100%', 'max-width': isPartShow ? 'calc(100% - 640px)' : 'calc(100% - 320px)', 'min-width': '800px' }"/>
            </div>
            <!-- <el-tabs
                v-model="activeName"
                type="card"
                class="page-template-tabs"
                :tab-position="'bottom'"
            >
                <el-tab-pane label="工程分解结构" name="first">
                    <div class="page-template-resolve flex flex-row flex-nowrap">
                        <ResolveMenu />
                        <ResolveList />
                        <ResolveTable />
                    </div>
                </el-tab-pane>
                <el-tab-pane label="数据交换模板" name="second" :style="{ marginLeft: '5px' }">
                    <div class="page-template-exchange flex flex-row flex-nowrap">
                        <ExchangeMenu />
                        <MineTable :key="'exchange'" :width="'calc(100vw - 390px)'" :maxHeight="'calc(100vh - 222px)'" />
                    </div>
                </el-tab-pane>
            </el-tabs> -->
        </div>
    </div>
    <DialogPartDialog
        ref="partDialog"
        v-model:part-visible="partVisible"
    />
    <DialogAddPropDialog
        ref="addPropDialog"
        v-model:addProp-visible="addPropVisible"
    />
    <DialogPutPropDialog
        ref="putPropDialog"
        v-model:putProp-visible="putPropVisible"
        :id="propId"
    />
</template>
<script setup lang="ts">
    import { useClipboard } from '@vueuse/core'
    import { useSetupViewer } from '~~/lib/viewer/composables/setup'
    import { graphql } from '~~/lib/common/generated/gql'
    import { useQuery, useQueryLoading } from '@vue/apollo-composable'
    import {
        projectPageQuery,
        latestModelsPaginationQuery,
        latestModelsQuery,
        projectModelCheckQuery
    } from '~~/lib/projects/graphql/queries'
    import { Optional } from '@speckle/shared'
    import { FetchService } from '~~/lib/server/fetch/service'
    import { Excel, ExcelInfo, exportExcel } from '~~/components/Mine/excel'
    import '~/assets/css/common.scss'
    definePageMeta({
        layout: 'fullscreen'
    })

    interface TabItem{
        id: number
        label: string
        value: string
    }

    const route = useRoute();
    const router = useRouter();
    const modelTableData = useModelTableData().value;
    const wbsContext = useWbsContext().value;
    const fetchService = new FetchService();
    const projectId = computed(() => route.params.id as string)
    const propId = ref<string>('');

    const state = useSetupViewer({
        projectId
    })

    const navActive = useState('navActive');

    const { result: projectPageResult } = useQuery(
        projectPageQuery,
        () => ({
            id: projectId.value,
            token: (route.query.token as Optional<string>) || null
        }),
        () => ({
            // Custom error policy so that a failing invitedTeam resolver (due to access rights)
            // doesn't kill the entire query
            errorPolicy: 'all'
        })
    )

    const { result: baseResult, variables: latestModelsVariables } = useQuery(
        latestModelsQuery,
        () => {
            return { projectId: route.params.id + '' }
        }
    )

    const partDialog = ref();
    const addPropDialog = ref();
    const putPropDialog = ref();

    const tableSpecies = ref('梁统计表');
    const partVisible = ref<boolean>(false);
    const addPropVisible = ref<boolean>(false);
    const putPropVisible = ref<boolean>(false);
    const isPartShow = ref<boolean>(false);

    const activeName = ref('first');
    const tabs = ref<TabItem[]>([
        { id: 0, label: '数据交换模板', value: 'first' },
        { id: 1, label: '工程分解结构', value: 'second' }
    ])

    const options = [
        { value: '梁统计表', label: '梁统计表' },
        { value: '基本墙', label: '基本墙' }
    ];

    const copyUrl = () => {
        const { copy } = useClipboard({ legacy: true })
        const url = new URL(window.location.href).toString()
        copy(url)
        ElMessage({
            message: '分享链接已复制，即可一键粘贴分享',
            type: 'success'
        })
    }

    const handleRequest = () => {
        console.log('handleRequest...');
    }

    const handlePartShow = () => {
        partVisible.value = true;
    }

    const handlePropShow = () => {
        addPropVisible.value = true;
    }

    const handlePartCollapse = () => {
        isPartShow.value = true;
    }

    const handlePutPropShow = (id: string) => {
        propId.value = id;
        putPropVisible.value = true;
    }

    const handleTabChange = (val: string) => {
        tabs.value.map((item: any) => {
            if(item.value === val){
                activeName.value = val;
            }
        })
        if(val === 'first'){
            isPartShow.value = false;
        }
    }

    const handleDownload = async () => {
        const tableData = modelTableData.tableList;
        const tableHeader = modelTableData.filterHeader;
        if(!tableData.length || !tableHeader.length){
            return;
        }

        const header = tableHeader.map((item: any) => {
            const col = { header: item.prop, key: item.prop };
            return col;
        })

        const data = tableData.map((item: any) => {
            const row = { ...item };
            return row;
        })

        console.log('filename:', wbsContext.wbsName);
        console.log('header:', header, 'data:', data);
        const file = await exportExcel(header, data);
        const url = URL.createObjectURL(file)
        const aLink = document.createElement('a')
        aLink.setAttribute('download', wbsContext.wbsName + '.xlsx');
        aLink.setAttribute('href', url)
        document.body.appendChild(aLink)
        aLink.click()
        document.body.removeChild(aLink)
        URL.revokeObjectURL(url);
    }

    const handleRoute = () => {
        const path = `/dacp/${projectId.value}`;
        router.push(path);
    }

    graphql(`
        fragment ModelPageProject on Project {
            id
            createdAt
            name
        }
    `)

    const project = computed(() => projectPageResult.value?.project || null);
    const model = computed(() => baseResult.value?.project.models.items.filter((item: any) => item.id === route.params.modelId)?.[0] || null)
    console.log('projectPageResult:', projectPageResult, 'baseResult:', baseResult);
    onMounted(() => {
        navActive.value = 1;
    });
</script>
<style scoped>
    .with-model{
      background: rgba(232, 243, 255, 1);
      font-family: PingFang SC;
      font-size: 12px;
      font-weight: 400;
      color: rgba(64, 128, 255, 1);
      display: flex;
      align-items: center;
    }
    .no-model{
      background: rgba(242, 244, 247, 1);
      font-family: PingFang SC;
      color : rgba(71, 84, 103, 1);
      font-size: 12px;
      font-weight: 400;
      display: flex;
      align-items: center;
    }
    .page-template{
        height: calc(100% - 68px);
        :deep(){
            .el-tabs__nav{
                margin-left: 10px;
            }
        }
        .fade-enter-active,
        .fade-leave-active {
            transition: all 0.5s ease;
        }

        .fade-enter-from,
        .fade-leave-to {
            opacity: 0;
            width: 0;
        }
    }
</style>
