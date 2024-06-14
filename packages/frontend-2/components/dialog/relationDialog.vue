<template>
    <LayoutDialog v-model:open="open">
        <div class="flex flex-col space-y-4">
            <div class="h4 text-foreground">关联模型</div>
        </div>
        <el-form class="mt-3 flex justify-end">
            <el-form-item>
                <el-input
                 v-model="search"
                 style="width: 120px;"
                 placeholder="搜索"
                 />
            </el-form-item>
        </el-form>
        <!-- <CommonLoadingBar :loading="showLoadingBar" /> -->
        <el-scrollbar>
            <div
                class="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-3 max-h-[650px] p-5"
                v-if="items?.length"
            >
                <ProjectPageModelsCard
                    v-for="(item, i) in items"
                    :key="item.id"
                    :model="item"
                    :project="project"
                    :show-actions="showActions"
                    :show-versions="showVersions"
                    :disable-default-link="disableDefaultLinks"
                    :style="`z-index: ${items.length - i};`"
                    @click="(ev: Event) => handleFileRelation(ev, item)"
                />
            </div>
        </el-scrollbar>
    </LayoutDialog>
</template>
<script setup lang="ts">
    import { debounce } from 'lodash-es'
    import { useInjectedViewerLoadedResources } from '~~/lib/viewer/composables/setup'
    import { useQuery, useQueryLoading } from '@vue/apollo-composable'
    import {
        projectPageQuery,
        latestModelsPaginationQuery,
        latestModelsQuery
    } from '~~/lib/projects/graphql/queries'
    import { FetchService } from '~~/lib/server/fetch/service'

    const emit = defineEmits<{
        (e: 'update:open', v: boolean): void
        (e: 'bind', val: boolean): void
    }>()

    const props = defineProps<{
        open: boolean
    }>()

    const { project, resourceItems } = useInjectedViewerLoadedResources()
    const route = useRoute();
    const router = useRouter();
    const { result: baseResult, variables: latestModelsVariables } = useQuery(
        latestModelsQuery,
        () => {
            return { projectId: route.params.id + '' }
        }
    )
    const fetchService = new FetchService();

    const search = ref('');
    const showLoadingBar = ref(false)
    const modelId = ref('')

    const open = computed({
        get: () => props.open,
        set: (newVal) => emit('update:open', newVal)
    })

    const items = computed(() => {
        const searchValue = search.value.trim();
        if(searchValue === ''){
            return baseResult.value?.project.models.items;
        }else{
            return baseResult.value?.project.models.items.filter((item: any) => item.name.includes(searchValue))
        }
    });

    const fileId = computed(() => route.params.fileId);
    const linkUrl = computed(() => `/dacp/${route.params.id}/models/${modelId.value}/files/${fileId.value}`)

    const handleFileRelation = (ev: Event, model: any) => {
        const { id } = model;
        modelId.value = id;
        fetchService
            .bodyPost('/sp/modelMain/linkObjects.do', { id: fileId.value, objectId: [id] })
            .then((res: any) => {
                if(res.code === 200){
                    router.push(linkUrl.value);
                    open.value = false;
                    emit('bind', true);
                }else{
                    ElMessage({
                        type: 'error',
                        message: res.msg || "服务错误，请联系网站管理员"
                    });
                }
            })
    }
</script>

<style lang="scss" scoped>
    :deep(){
        .el-input__wrapper{
            background-color: rgba(252, 252, 252, 1);
        }
    }
</style>