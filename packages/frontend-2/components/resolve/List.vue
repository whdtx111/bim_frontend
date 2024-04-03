<template>
    <div class="page-resolve">
        <div class="page-resolve-list mx-2">
            <div class="flex flex-row flex-nowrap justify-between pt-2">
                <h3>部位列表</h3>
                <el-input
                    v-model="listName"
                    style="width: 160px"
                    size="small"
                    placeholder="搜索"
                    suffix-icon="Search"
                />
                <span class="cursor-pointer hover:text-primary">
                    <i class="iconfont icon-tianjia align-middle"></i>
                    <span style="font-size: 12px;"> 新增</span>
                </span>
                <span class="cursor-pointer hover:text-primary">
                    <i class="iconfont icon-piliangbianji align-middle"></i>
                    <span style="font-size: 12px;"> 批量编辑</span>
                </span>
            </div>
            <MineTree
             :data="list"
             style="height: 560px;"
             node-key="id"
             :default-expanded-keys="[1]"
             :icons="['icon-biaoqian101', 'icon-biaoqian101', 'icon-jian', 'icon-tianjia1']"
             >
                <template #header>
                    <p class="px-2 cursor-pointer hover:text-primary">
                        <i class="iconfont icon-chakan" style="font-size: 20px;vertical-align: middle;"></i>
                        <span style="font-size: 12px;"> 查看明细部位</span>
                    </p>
                </template>
            </MineTree>
            <div class="page-resolve-edit">
                <div class="page-resolve-edit-header flex flex-row flex-nowrap justify-between items-center p-2">
                    <h3>分部分项属性编辑器</h3>
                    <p>
                        <span class="cursor-pointer hover:text-primary">
                            <i class="iconfont icon-tianjia align-middle"></i>
                            <span> 新增属性</span>
                        </span>
                        <span class="pl-2 cursor-pointer hover:text-primary">
                            <i class="iconfont icon-shanchu align-middle"></i>
                            <span> 删除属性</span>
                        </span>
                    </p>
                </div>
                <div class="page-resolve-edit-input p-1">
                    <span>选择算量模型</span>
                    <el-input v-model="model" style="width: 240px;margin-left: 10px;" placeholder="" />
                </div>
                <el-table
                 :data="tableData" 
                 class="page-resolve-table" 
                 style="max-height: 220px;overflow-y:scroll;width: 100%;">
                    <el-table-column label="序" prop="id" width="60">
                        <template #header>
                            <span class="page-resolve-table-header">序</span>
                        </template>
                        <template #default="scope">
                            <span class="page-resolve-table-column">{{ scope.row.id }}</span>
                        </template>
                    </el-table-column>
                    <el-table-column label="属性名称" prop="name" width="80">
                        <template #header>
                            <span class="page-resolve-table-header">属性名称</span>
                        </template>
                        <template #default="scope">
                            <span class="page-resolve-table-column">{{ scope.row.name }}</span>
                        </template>
                    </el-table-column>
                    <el-table-column label="属性编辑" prop="edit" width="80">
                        <template #header>
                            <span class="page-resolve-table-header">属性编辑</span>
                        </template>
                        <template #default="scope">
                            <span class="page-resolve-table-column" @click="handleEdit(scope)">
                                <i class="iconfont icon-bianji1 cursor-pointer"></i>
                            </span>
                        </template>
                    </el-table-column>
                    <el-table-column label="单位" prop="unit" width="60">
                        <template #header>
                            <span class="page-resolve-table-header">单位</span>
                        </template>
                        <template #default="scope">
                            <span class="page-resolve-table-column">{{ scope.row.unit }}</span>
                        </template>                        
                    </el-table-column>
                    <el-table-column label="附" prop="desc" width="60">
                        <template #header>
                            <span class="page-resolve-table-header">附</span>
                        </template>
                        <template #default="scope">
                            <span class="page-resolve-table-column">{{ scope.row.desc }}</span>
                        </template>                        
                    </el-table-column>
                </el-table>
            </div>
        </div>
    </div>
</template>
<script setup lang="ts">
    import { list } from './config';
    const listName = ref<string>('');
    const model = ref<string>('');
    const activeRow = ref<number>(-1);
    const isEdit = ref<boolean>(false);

    const tableData = [
        {
            id: 1,
            name: '位置',
            edit: '',
            unit: '',
            desc: ''
        },
        {
            id: 2,
            name: '',
            edit: '',
            unit: '',
            desc: ''
        },
        {
            id: 3,
            name: '',
            edit: '',
            unit: '',
            desc: ''
        },
        {
            id: 4,
            name: '',
            edit: '',
            unit: '',
            desc: ''
        },
        {
            id: 5,
            name: '',
            edit: '',
            unit: '',
            desc: ''
        },
        {   
            id: 6,
            name: '',
            edit: '',
            unit: '',
            desc: ''
        },
        {
            id: 7,
            name: '',
            edit: '',
            unit: '',
            desc: ''
        },
        {
            id: 8,
            name: '',
            edit: '',
            unit: '',
            desc: ''
        },
    ]

    const handleEdit = (scope: any) => {
        console.log('scope:', scope);
    }
</script>
<style scoped>
    .page-resolve{
        &-list{
            height: 100%;
        }
        &-edit{
            height: 300px;
            background-color: #fff;
            margin: 5px;
            color: #000;
            font-family: 'PingFang Regular';
            h3{
                font-family: 'PingFang Semibold';
            }
            p{
                font-size: 12px;
            }
            &-input{
                border: 1px solid #d4d4d4;
                border-left: none;
                border-right: none;
                span{
                    font-size: 14px;
                }
            }
        }
        &-table{
            :deep(.el-table__header){
                .cell{
                    font-family: 'PingFang Light';
                    color: #000;
                    text-align: center;
                }
            }
            :deep(.el-table__body){
                .cell{
                    font-family: 'PingFang Light';
                    color: #000;
                    text-align: center;
                }
            }
        }
    }
</style>