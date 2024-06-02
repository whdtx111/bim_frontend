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
                        <ViewerFile />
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

    const state = useSetupViewer({
        projectId
    })

    const {
        resources: {
            response: { project }
        }
    } = state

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

    const projects = computed(() => projectPageResult?.value?.project);

    console.log('file project:', projectPageResult);

    onMounted(() => {
        navActive.value = 1;
    })
</script>
<style lang="scss" scoped>

</style>