<template>
    <ViewerPostSetupWrapper>
        <div class="absolute top-0 left-0 w-screen h-screen">
            <ClientOnly>
                <!-- Sidebar sketches -->
                <Transition
                    enter-from-class="opacity-0"
                    enter-active-class="transition duration-1000"
                >
                    <ViewerBar
                        class="z-20"
                        :name="projects?.name" 
                    />
                </Transition>
                <div class="w-full h-full" @mouseup="handleBoxUp">
                    <div
                        class="inline-block h-full special-gradient relative"
                        :style="{ width: `calc(${leftWidth}%)` }"
                        v-if="isSplit"
                    >
                        <!-- 模型查看器 -->
                        <template v-if="isBind">
                            <ViewerBase />
                            <!-- 左侧按钮 -->
                            
                            <Transition
                                enter-from-class="opacity-0"
                                enter-active-class="transition duration-1000"
                            >
                                <ViewerAnchoredPoints />
                            </Transition>
                        </template>
                        <template v-else>
                            <div class="w-full h-full absolute flex items-center justify-center">
                                <div>
                                    <el-empty>
                                        <template #image>
                                            <img src="~~/assets/images/empty-model.png" alt="">
                                        </template>
                                        <template #description>
                                            <span class="text-slate-400 text-sm">文件还没有关联模型</span>
                                        </template>
                                        <el-button type="primary" size="default" @click="handleRelation">关联模型</el-button>
                                    </el-empty>
                                </div>
                            </div>
                        </template>
                    </div>
                    <div
                        class="h-full relative inline-flex flex-row"
                        :style="{ width: `calc(${100 - leftWidth}%)` }"
                        >
                        <div
                            class="absolute z-40 flex flex-col space-y-2 bg-green-300/0 px-2 mt-[7.2rem]"
                            style="left: 40px;"
                            >
                            <ViewerControlsButtonToggle
                                v-for="(item, index) in activeControl"
                                v-tippy="item.tippy"
                                :active="item.isActive"
                                @click="toggleActiveControl(index)"
                            >
                                <i :class="['iconfont', item.icon]" style="font-size: 16px;"></i>
                            </ViewerControlsButtonToggle>
                        </div>
                        <div
                            class="resizer"
                            @mousedown="handleDown"
                            @mousemove="handleMove"
                            @mouseup="handleUp"
                        ></div>
                        <div 
                            class="inline-block w-full h-full special-gradient"
                            :style="{ width: `calc(100% - 7px)` }"
                        >
                            <ViewerFile :fileId="fileId" />
                        </div>
                    </div>
                </div>
                <ViewerLoadingBar class="z-20" />
                <!-- 关联弹窗 -->
                <DialogRelationDialog
                 v-model:open="isOpen"
                 @bind="handleBind"
                 />
            </ClientOnly>
        </div>
    </ViewerPostSetupWrapper>
   
</template>
<script setup lang="ts">
    import { graphql } from '~~/lib/common/generated/gql'
    import { useQuery, useQueryLoading } from '@vue/apollo-composable'
    import { projectPageQuery, latestModelsPaginationQuery, latestModelsQuery } from '~~/lib/projects/graphql/queries'
    import { useSetupViewer } from '~~/lib/viewer/composables/setup'
    import { Optional } from '@speckle/shared'
    import { useMixpanel } from '~~/lib/core/composables/mp'
    import { FetchService } from '~~/lib/server/fetch/service'
    import {
        onKeyboardShortcut,
        ModifierKeys,
        getKeyboardShortcutTitle
    } from '@speckle/ui-components'

    // type ActiveControl =
    // | 'none'
    // | 'draw'
    // | 'split'

    interface ActiveControl{
        id: number
        name: string
        isActive: boolean
        tippy: string
        icon: string
        cb?: () => void
    }


    const navActive = useState('navActive');
    const tourState = useTourStageState()

    definePageMeta({
        layout: 'viewer',
        middleware: ['require-valid-project'],
        pageTransition: false, // NOTE: transitions fuck viewer up
        layoutTransition: false,
        key: '/projects/:id/models/resources' // To prevent controls flickering on resource url param changes
    })

    const route = useRoute()
    const fetchService = new FetchService();

    const leftWidth = ref<number>(50);
    const isSplit = ref<boolean>(false);
    const isBind = ref<boolean>(false);
    const isOpen = ref<boolean>(false);

    const projectId = computed(() => route.params.id as string)
    const fileId = computed(() => route.params.fileId);

    const state = useSetupViewer({
        projectId
    })

    graphql(`
        fragment ModelPageProject on Project {
            id
            createdAt
            name
        }
    `)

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

    const activeControl = ref<ActiveControl[]>([
        { id: 1, name: 'draw', isActive: true, tippy: '文档', icon: 'icon-documentation-files' },
        { id: 2, name: 'split', isActive: false, tippy: '分屏', icon: 'icon-split-screen', cb(){
            isSplit.value = !isSplit.value;
        }}
    ])

    const toggleActiveControl = (index: number) => {
        activeControl.value[index].isActive = !activeControl.value[index].isActive;
        if(typeof activeControl.value[index]?.cb === 'function'){
            activeControl.value[index]?.cb();
        }
    }

    let isResize = false;
    let clientWidth: number;
    let clientHeight: number;

    const handleBoxUp = () => {
        isResize = false;
    }

    const handleDown = (ev: MouseEvent) => {
        console.log('down ev:', ev);
        isResize = true;
    }

    const handleMove = (ev: MouseEvent) => {
        if(!isResize){
            return;
        }
        const { clientX } = ev;
        console.log('clientX:', clientX);
        let width = Math.max(((clientX - 7) / clientWidth) * 100, clientX / clientWidth * 100);
        // leftWidth.value = width;
    }

    const handleUp = (ev: MouseEvent) => {
        console.log('up ev:', ev);
        isResize = false;
    }

    const handleResize = (ev: Event) => {
        console.log('resize:', ev);
        clientWidth = document.body.clientWidth;
        clientHeight = document.body.clientHeight;
    }

    const handleRelation = () => {
        isOpen.value = true;
    }

    const handleBind = (val: boolean = false) => {
        isBind.value = val;
    }

    const zoomExtentsShortcut = ref(
        `缩放 (${getKeyboardShortcutTitle([ModifierKeys.AltOrOpt, 'Space'])})`
    )

    // Viewer actions kbd shortcuts
    onKeyboardShortcut([ModifierKeys.AltOrOpt], ' ', () => {
        trackAndzoomExtentsOrSelection()
    })

    const mp = useMixpanel()

    const trackAndzoomExtentsOrSelection = () => {
        // zoomExtentsOrSelection()
        mp.track('Viewer Action', { type: 'action', name: 'zoom', source: 'button' })
    }


    const projects = computed(() => projectPageResult?.value?.project);

    watch(isSplit, (newVal) => {
        if(newVal === false){
            // tourState.value.isShowDWG = true;
            leftWidth.value = 0;
        }else{
            leftWidth.value = 50;
            // tourState.value.isShowDWG = false;            
        }
    }, { immediate: true })

    onMounted(() => {
        navActive.value = 1;
        clientWidth = document.body.clientWidth;
        clientHeight = document.body.clientHeight;
        // console.log('width:', clientWidth, 'height:', clientHeight);
        window.addEventListener('resize', handleResize);
        fetchService
            .get('/sp/modelMain/getFileById.do', { id: fileId.value })
            .then((res: any) => {
                console.log('res:', res);
                if(res.code === 200){
                    if(/\.dwg$/i.test(res.data.name)){
                        activeControl.value[0].icon = 'icon-tuzhiziliao';
                        activeControl.value[0].tippy = '图纸'
                    }
                    if(res.data.objectId?.length){
                        isBind.value = true;
                    }
                }else{
                    ElMessage({
                        type: 'error',
                        message: res.msg || '服务器异常，请联系网站管理员'
                    });
                    return;
                }
            })
    })

    onUnmounted(() => {
        window.removeEventListener('resize', handleResize);
    })

</script>
<style lang="scss" scoped>
    .resizer {
        width: 7px; /* Width of the resizer */
        height: 100%;

        /* background-color: darkgray; */
        cursor: col-resize; /* Cursor changes to indicate resizing */
         /* Place the resizer on the left side */
        z-index: 999;
    }

    .fade-enter-active,
    .fade-leave-active {
        transition: all 0.5s ease;
    }

    .fade-enter-from,.fade-leave-to{
        opacity: 0;
        width: 0;
    }
</style>