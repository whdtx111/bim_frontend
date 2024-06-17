<template>
    <div class="h-full">
        <div style="height: 56px;"></div>
        <div class="flex flex-col" style="height: calc(100% - 56px);">
        <!-- <div class="page-template pd-1 flex items-center">
            <h3>数据模板</h3>
            <el-select v-model="tableSpecies" style="width: 160px;margin-right: 12px;">
                <el-option
                    v-for="item in options"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                />
            </el-select>
            <div class="page-template-icons">
                <span class="page-template-icon">
                    <i class="iconfont icon-wenjian-daoru"></i>
                </span>
                <span class="page-template-icon">
                    <i class="iconfont icon-quanxian"></i>
                </span>
                <span class="page-template-icon" @click="copyUrl">
                    <i class="iconfont icon-fenxiang-m"></i>
                </span>
            </div>
        </div> -->
            <div class="p-3 mt-1 flex flex-row flex-nowrap justify-between items-center bg-white text-black">
                <div class="flex items-center">
                    <i 
                        class="iconfont icon-arrow-narrow-left cursor-pointer"
                        style="font-size: 28px;"
                        @click="handleRoute"
                    >
                    </i>
                    <span
                        class="text-lg tracking-widest ml-2 "
                        style="font-size: 28px;"
                    >
                        模板元数据表
                    </span>
                    <span
                        class="inline-block px-2 py-1 bg-slate-100 rounded ml-3"
                        v-if="model"
                    >
                        <i class="iconfont icon-moxingchakan" style="font-size: 18px;"></i>
                        <span class="pl-1 truncate">{{ model?.name }}</span>
                    </span>
                </div>
                <div>
                    <span class="pr-3 hover:text-primary cursor-pointer">
                        <i class="iconfont icon-tongbu"></i>
                        <span class="pl-1">同步数据</span>
                    </span>
                    <span class="pr-3 hover:text-primary cursor-pointer">
                        <i class="iconfont icon-wenjian-daoru"></i>
                        <span class="pl-1">导入</span>
                    </span>
                    <span class="pr-3 hover:text-primary cursor-pointer">
                        <i class="iconfont icon-download-cloud"></i>
                        <span class="pl-1">下载</span>
                    </span>
                    <span class="pr-3 hover:text-primary cursor-pointer" @click="copyUrl">
                        <i class="iconfont icon-fenxiang-m"></i>
                        <span class="pl-1">分享</span>
                    </span>
                </div>
            </div>
            <div class="w-full flex-1 page-template relative flex flex-row flex-nowrap" style="margin-top: 2px;">
                <!-- <el-tabs v-model="activeName" class="w-[20%] h-full bg-white">
                    <el-tab-pane label="数据交换模板" name="first">数据交换模板</el-tab-pane>
                    <el-tab-pane label="工程分解结构" name="second">工程分解结构</el-tab-pane>
                </el-tabs> -->
                <MineTab
                    :tabs="tabs"
                    :active="activeName"
                    @tab-change="handleTabChange">
                    <div v-show="activeName === 'first'" class="h-full">
                        <TemplateMenu />
                    </div>
                    <div v-show="activeName === 'second'">
                        bbb
                    </div>
                </MineTab>
                <div class="flex-1"></div>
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
    const fetchService = new FetchService();
    const projectId = computed(() => route.params.id as string)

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

    
    const tableSpecies = ref('梁统计表');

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

    const handleTabChange = (val: string) => {
        tabs.value.map((item: any) => {
            if(item.value === val){
                activeName.value = val;
            }
        })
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
    .page-template{
        :deep(){
            .el-tabs__nav{
                margin-left: 10px;
            }
        }
    }
</style>