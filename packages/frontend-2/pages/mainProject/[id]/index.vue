<template>
    <div style="padding-top: 56px;">
        <div class="page-mainProj">
            <el-tabs tab-position="left" class="page-mainProj-tabs">
                <el-tab-pane>
                    <template #label>
                        <i class="iconfont icon-fenzu"></i>
                    </template>
                    <MainProjectDict />
                </el-tab-pane>
                <el-tab-pane>
                    <template #label>
                        <i class="iconfont icon-fenzu"></i>
                    </template>
                    <MainProjectClassify />
                </el-tab-pane>
                <el-tab-pane>
                    <template #label>
                        <i class="iconfont icon-fenzu"></i>
                    </template>
                    <MainProjectEbs />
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

    onMounted(() => {
        navActive.value = 4;
    })
</script>

<style scoped>
    @import url("../style.scss");
</style>