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
                <div class="flex flex-row justify-between items-center w-full h-full">
                    <div class="w-[50%] h-full special-gradient relative ">
                        <ViewerBase />
                        <!-- 左侧按钮 -->
                        <div
                            class="absolute z-40 flex h-screen flex-col space-y-2 bg-green-300/0 px-2 pt-[7.2rem]"
                        >
                            <ViewerControlsButtonToggle
                                v-tippy="modelsShortcut"
                                :active="activeControl === 'models'"
                                @click="toggleActiveControl('models')"
                            >
                                <i class="iconfont icon-tuzhiziliao" style="font-size: 16px;"></i>
                            </ViewerControlsButtonToggle>
                        </div>
                        <Transition
                            enter-from-class="opacity-0"
                            enter-active-class="transition duration-1000"
                        >
                            <ViewerAnchoredPoints />
                        </Transition>
                    </div>
                    <div 
                        class="w-[50%] h-full special-gradient"
                    >
                        <ViewerFile :fileId="fileId" />
                    </div>
                </div>
                <ViewerLoadingBar class="z-20" />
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
    import {
        onKeyboardShortcut,
        ModifierKeys,
        getKeyboardShortcutTitle
    } from '@speckle/ui-components'

    type ActiveControl =
    | 'none'
    | 'models'
    | 'explorer'
    | 'filters'
    | 'discussions'
    | 'tree'
    | 'isStructure'
    | 'showTable'
    | 'coloer'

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

    const modelsShortcut = ref(
        `视图 (${getKeyboardShortcutTitle([ModifierKeys.AltOrOpt, 'm'])})`
    )

    const activeControl = ref<ActiveControl>('models')

    const toggleActiveControl = (control: ActiveControl) => {
        let type = 'none' as ActiveControl
        if (activeControl.value === control) {
            type = 'none'
        } else {
            type = control
        }
        activeControl.value = type
        // isMeasure.value = false
    }

    const projects = computed(() => projectPageResult?.value?.project);

    onMounted(() => {
        navActive.value = 1;
    })
</script>
<style lang="scss" scoped>

</style>