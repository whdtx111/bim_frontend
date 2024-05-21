<template>
    <div style="padding-top: 56px;">
        <div class="page-mainProj">
            <el-tabs
             tab-position="left"
             class="page-mainProj-tabs"
             v-model="activeName"
            >
                <el-tab-pane name="first">
                    <template #label>
                        <div class="inline-flex flex-col items-center">
                            <i class="iconfont icon-shujuziyuan" style="font-size: 24px;"></i>         
                            <span>数据资源</span>
                        </div>
                    </template>
                    <MainProjectData v-if="activeName === 'first'"/>
                </el-tab-pane>
                <el-tab-pane name="second">
                    <template #label>
                        <div class="inline-flex flex-col items-center">
                            <i class="iconfont icon-shuxingzidian" style="font-size: 24px;"></i>         
                            <span>属性字典</span>
                        </div>
                    </template>
                    <MainProjectDict v-if="activeName === 'second'"/>
                </el-tab-pane>
                <el-tab-pane name="third">
                    <template #label>
                        <div class="inline-flex flex-col items-center">
                            <i class="iconfont icon-fenleibianma" style="font-size: 24px;"></i>         
                            <span>分类编码</span>
                        </div>
                    </template>
                    <MainProjectClassify v-if="activeName === 'third'"/>
                </el-tab-pane>
                <el-tab-pane name="fourth">
                    <template #label>
                        <div class="inline-flex flex-col items-center">
                            <i class="iconfont icon-EBSzidian" style="font-size: 24px;"></i>         
                            <span>EBS字典</span>
                        </div>
                    </template>
                    <MainProjectEbs v-if="activeName === 'fourth'"/>
                </el-tab-pane>
                <el-tab-pane name="fifth">
                    <template #label>
                        <div class="inline-flex flex-col items-center">
                            <i class="iconfont icon-bianmazidian" style="font-size: 24px;"></i>         
                            <span>编码字典</span>
                        </div>
                    </template>
                    编码字典
                </el-tab-pane>
            </el-tabs>
        </div>
    </div>
</template>

<script setup lang="ts">
    definePageMeta({
        layout: 'fullscreen'
    })

    const navActive = useState('navActive');

    const activeName = ref<string>('first');

    onMounted(() => {
        navActive.value = 4;
    })
</script>

<style scoped>
    @import url('./style.scss');
</style>