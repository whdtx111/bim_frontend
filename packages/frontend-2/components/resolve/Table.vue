<template>
    <div class="page-resolve-table flex-1">
        <MineTable :height="'calc(100% - 410px)'" :maxHeight="'calc(100vh - 565px)'" :minHeight="'300px'" :width="'calc(100vw - 775px)'" :key="'resolve'" >
            <template #body>
                <div class="page-resolve-computed mt-2 flex flex-col flex-wrap">
                    <h3 class="px-5 py-1">计算设置</h3>
                    <div class="page-resolve-oper border-tb px-5 py-1 flex flex-row">
                        <div class="cursor-pointer hover:text-primary">
                            <i class="iconfont icon-tianjia align-middle"></i>&nbsp;<span>增加算量步骤</span>
                        </div>
                        <div class="ml-5 op">
                            <span>操作符：</span>
                            <span class="cursor-pointer">+</span>
                            <span class="cursor-pointer">-</span>
                            <span class="cursor-pointer">*</span>
                            <span class="cursor-pointer">/</span>
                            <span class="cursor-pointer">^</span>
                            <span class="cursor-pointer">0</span>
                            <span class="cursor-pointer">P1</span>
                        </div>
                        <div class="ml-5 op">
                            <span>步骤：</span>
                            <span class="cursor-pointer">#L1</span>
                            <span class="cursor-pointer">#L2</span>
                            <span class="cursor-pointer">#L3</span>
                            <span class="cursor-pointer">#L4</span>
                        </div>
                        <div class="ml-5 px-2 func cursor-pointer">
                            fx插入函数
                        </div>
                        <div class="px-2 border-r cursor-pointer" title="删除">
                            <i class="iconfont icon-shanchu"></i>
                        </div>
                        <div class="px-2 border-r cursor-pointer">
                            <i class="iconfont icon-chakan align-middle"></i>
                            <span class="pl-1">显示快捷引用</span>
                        </div>
                    </div>
                    <div class="page-resolve-attr px-5 py-1 flex flex-row items-center">
                        <span>属性：</span>
                        <div class="ml-8">
                            <span class="align-middle mr-3 cursor-pointer hover:text-primary" style="line-height: 28px;">里程</span>
                            <el-divider direction="vertical" />
                            <span class="align-middle mr-3 ml-3 cursor-pointer hover:text-primary">桩长</span>
                            <el-divider direction="vertical" />
                            <span class="align-middle mr-3 ml-3 cursor-pointer hover:text-primary">桩径</span>
                        </div>
                    </div>
                    <div class="page-resolve-step border-tb px-5 py-1 flex flex-row items-center">
                        <div style="width: 180px;">
                            <el-checkbox v-model="step" label="步骤：" />
                        </div>
                        <p style="width: 320px;">计算公式</p>
                        <p style="width: 150px;">选择</p>
                        <p style="width: 150px;">计算结果</p>
                        <p style="width: 130px;">单位</p>
                        <p class="flex-1">说明</p>
                    </div>
                </div>
            </template>
        </MineTable>
    </div>
</template>
<script setup lang="ts">
    const step = ref<boolean>(false);
</script>
<style scoped>
    .page-resolve-table{
        height: 100%;
        .page-resolve-computed{
            height: 335px;
            background-color: #fff;
            h3{
                font-family: 'PingFang Semibold';
            }
            span{
                font-size: 12px;
                font-family: 'PingFang Regular';
            }
            .func{
                border: 1px solid #d4d4d4;
                border-top: none;
                border-bottom: none;
            }
            .border-r{
                border: 1px solid #d4d4d4;
                border-top: none;
                border-bottom: none;
                border-left: none;
            }
            .border-tb{
                border: 1px solid #d4d4d4;
                border-left: none;
                border-right: none;
            }
            .border-b{
                border: 1px solid #d4d4d4;
                border-left: none;
                border-right: none;
                border-top: none;
            }
            .page-resolve-oper{
                .op{
                    span:not(:first-child, :nth-child(2)){
                        padding-left: 20px;
                    }
                    span:not(:first-child){
                        color: #94959C;
                        font-size: 16px;
                    }
                }
            }
            .page-resolve-attr{
                span{
                    color: #000;
                }
            }
            .page-resolve-step{
                background-color: #eaeef3;
                font-size: 12px;
                p{
                    text-align: left;
                }
            }
        }
    }
</style>
