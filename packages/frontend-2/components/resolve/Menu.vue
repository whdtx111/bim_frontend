<template>
    <div class="page-resolve">
        <div class="page-resolve-tree">
            <div class="page-resolve-header flex flex-row flex-nowrap justify-between">
                <h3>工程分解结构</h3>
                <el-input
                    v-model="resolveName"
                    style="width: 160px"
                    size="small"
                    placeholder="按分项名称搜索"
                    suffix-icon="Search"
                />
                <span>
                    <i class="iconfont icon-shezhi"></i>
                    设置
                </span>
            </div>
            <MineTree
             :data="data"
             style="height: 871px;"
             node-key="id"
             :default-expanded-keys="[2, 3]"
             :icons="['icon-wenjianjia-dakai', 'icon-24gl-folder', 'icon-biaoqian101', 'icon-biaoqian101']"
             >
                <template #header>
                    <h3>ZK60+568.92-ZK61+017.08</h3>
                </template>
            </MineTree>
        </div>
    </div>
</template>
<script setup lang="ts">
    import { data } from './config';
    const resolveName = ref<string>('');

    onMounted(() => {
        
    })
</script>
<style>
    .page-resolve{
        width: 385px;
        flex-shrink: 0;
        height: 910px;
        background-color: #eaeef3;
        &-header{
            padding: 10px 15px 0;
            span{
                font-family: 'PingFang Semibold';
                font-weight: 600;
                font-size: 16px;
                color: #000;
                cursor: pointer;
            }
        }
        &-tree{
            h3{
                font-family: 'PingFang Semibold';
                font-weight: 600;
                font-size: 16px;
                color: #000;
            }
        }
    }
</style>