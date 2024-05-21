<template>
    <div style="padding-top: 56px;">
        <div class="page-template pd-1 flex items-center">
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
        </div>
        <el-tabs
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
        </el-tabs>
    </div>
</template>
<script setup lang="ts">
    import { useClipboard } from '@vueuse/core'
    import { useSetupViewer } from '~~/lib/viewer/composables/setup'
    import { graphql } from '~~/lib/common/generated/gql'

    definePageMeta({
        layout: 'fullscreen'
    })

    const route = useRoute()
    const projectId = computed(() => route.params.id as string)

    const state = useSetupViewer({
        projectId
    })

    const navActive = useState('navActive');

    const tableSpecies = ref('梁统计表');

    const activeName = ref('first');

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

    graphql(`
        fragment ModelPageProject on Project {
            id
            createdAt
            name
        }
    `)

    onMounted(() => {
        navActive.value = 3;
        console.log('state:', state);
    });
</script>
<style scoped>
    .page-template{
        width: 100%;
        height: 60px;
        background-color: #fff;

        h3{
            font-size: 24px;
            margin-right: 20px;
            font-family: 'PingFang PC';
            color: #000;
            font-weight: bold;
        }
        &-icon{
            width: 35px;
            height: 35px;
            display: inline-block;
            box-shadow: 1px 1px 5px 2px rgba(206, 206, 206, 0.2);
            margin-right: 10px;
            cursor: pointer;
            text-align: center;
            line-height: 35px;
            font-weight: bold;
        }
        &-exchange, &-resolve{
            height: 100%;
        }
        &-exchange{
            min-width: 800px;
        }
        &-resolve{
            min-width: 500px;
        }
        &-tabs{
            :deep(.el-tabs__nav){
                border: none;
            }
            :deep(.el-tabs__header){
                margin-top: 0;
                border: none;
            }
            :deep(.el-tabs__content){
                height: calc(100vh - 156px);
                /* min-height: 800px; */
                min-height: 680px;
                overflow: visible;
                .el-tab-pane{
                    height: 100%;
                }
            }
            :deep(.el-tabs__item){
                margin-left: 10px;
                border-top: none!important;
                border-bottom-right-radius: 10px;
                border-bottom-left-radius: 10px;
                border-color: rgba(211, 215, 221, 1);
                background-color: rgba(230, 234, 239, 1);
            }
            :deep(.is-active){
                color: #000;
                background-color: #fff;
            }
        }
    }

    .pd-1{
        padding: 1rem;
    }
</style>