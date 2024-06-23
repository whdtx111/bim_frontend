<template>
    <div class="w-full h-full" style="border-left: 1px solid #eaecf0;">
        <div style="height: calc(100% - 420px);">
            <div class="w-full flex flex-row justify-between items-center p-3">
                <span class="font-semibold">部位列表</span>
                <span class="cursor-pointer hover:text-primary" @click="handlePart">
                    <i class="iconfont icon-plus-circle align-middle" style="font-size: 20px;"></i>
                    <span style="font-size: 14px;"> 新增部位</span>
                </span>
            </div>
            <el-scrollbar style="height: calc(100% - 54px);" class="p-2">
                <div>
                    <el-tree
                     v-for="(item, index) in treeData"
                     :key="item.id"
                     :data="[item]"
                     default-expand-all
                     >
                    
                    </el-tree>
                </div>
            </el-scrollbar>
        </div>
        <div class="h-[420px]" style="border-top: 1px solid #eaecf0;">
            <div class="w-full p-3 flex flex-row justify-between items-center">
                <span>部位属性</span>
                <div>
                    <span class="cursor-pointer hover:text-primary mr-3" @click="handleProp">
                        <i class="iconfont icon-plus-circle align-middle" style="font-size: 20px;"></i>
                        <span style="font-size: 14px;"> 新增</span>
                    </span>
                    <span class="cursor-pointer hover:text-primary" @click="isDelete = !isDelete">
                        <template v-if="!isDelete">
                            <i class="iconfont icon-shanchu align-middle" style="font-size: 20px;"></i>
                            <span style="font-size: 14px;"> 删除</span>                            
                        </template>
                        <template v-else>
                            <i class="iconfont icon-bianji1 align-middle" style="font-size: 20px;"></i>
                            <span style="font-size: 14px;"> 编辑</span>  
                        </template>
                    </span>
                </div>
            </div>
            <el-scrollbar style="height: calc(100% - 54px);">
                <el-table
                 :data="tableData"
                 class="w-full h-full px-5"
                 :cell-style="{ 'text-align': 'center' }"
                 :header-cell-style="{ 'text-align': 'center', 'background': 'rgb(242, 247, 249)' }"
                 :header-row-style="{ 'color': 'rgb(71, 84, 103)' }"
                 empty-text="暂无新增属性"
                 >
                  <el-table-column label="序号" width="50">
                    <template #default="scope">
                        {{ scope.$index + 1 }}
                    </template>
                  </el-table-column>
                  <el-table-column label="属性名" prop="name" width="58">
                    <template #default="scope">
                        <div class="w-full truncate" :title="scope.row.name">{{ scope.row.name }}</div>
                    </template>
                  </el-table-column>
                  <el-table-column label="属性值" prop="value" width="55">
                    <template #default="scope">
                        <div class="w-full truncate" :title="scope.row.value">{{ scope.row.value }}</div>
                    </template>
                  </el-table-column>
                  <el-table-column label="单位" prop="unit" width="55">
                    <template #default="scope">
                        <div class="w-full truncate" :title="scope.row.unit">{{ scope.row.unit }}</div>
                    </template>  
                  </el-table-column>
                  <el-table-column label="操作" width="60">
                    <template #default="scope">
                        <i 
                            class="iconfont icon-bianji1 cursor-pointer hover:text-primary"
                            @click="handleEdit(scope)"
                            v-if="!isDelete"
                            >
                        </i>
                        <i
                            class="iconfont icon-shanchu cursor-pointer hover:text-primary"
                            @click="handleDelete(scope)"
                            v-else
                        ></i>
                    </template>
                  </el-table-column>
                </el-table>
            </el-scrollbar>
        </div>
    </div>
</template>
<script setup lang="ts">
    const emits = defineEmits<{
        (e: 'part-show'): void
        (e: 'prop-show'): void
        (e: 'putProp-show', id: string): void
    }>();

    const { $eventBus } = useNuxtApp();

    const treeData = ref<any>();
    const tableData = ref<any>();
    const isDelete = ref<boolean>(false);
    const isEdit = ref<boolean>(false);
    const editIndex = ref<number>(-1);

    const data = [
        { name: '桩长', value: '320', unit: 'm' },
        { name: '半径', value: '50', unit: 'm' },
        { name: '质量', value: '500', unit: 'kg' },
        { name: '桩长', value: '320', unit: 'm' },
        { name: '半径', value: '50', unit: 'm' },
        { name: '质量', value: '500', unit: 'kg' },
        { name: '桩长', value: '320', unit: 'm' },
        { name: '半径', value: '50', unit: 'm' },
        { name: '质量', value: '500', unit: 'kg' },
        { name: '桩长', value: '320', unit: 'm' },
        { name: '半径', value: '50', unit: 'm' },
        { name: '质量', value: '500', unit: 'kg' },
        { name: '桩长', value: '320', unit: 'm' },
        { name: '半径', value: '50', unit: 'm' },
        { name: '质量', value: '500', unit: 'kg' },
        { name: '桩长', value: '320', unit: 'm' },
        { name: '半径', value: '50', unit: 'm' },
        { name: '质量', value: '500', unit: 'kg' },        
        { name: '桩长', value: '320', unit: 'm' },
        { name: '半径', value: '50', unit: 'm' },
        { name: '质量', value: '500', unit: 'kg' },
        { name: '桩长', value: '320', unit: 'm' },
        { name: '半径', value: '50', unit: 'm' },
        { name: '质量', value: '500', unit: 'kg' },
    ]

    const handlePart = () => {
        emits('part-show');
    }

    const handleProp = () => {
        emits('prop-show');
    }

    const handleEdit = (scope: any) => {
        console.log('scope:', scope);
        editIndex.value = scope.$index;
        isEdit.value = true;
        emits('putProp-show', scope.$index);
        console.log('editIndex:', editIndex.value, 'isEdit:', isEdit.value);
    }

    const handleUpdate = () => {
        isEdit.value = false;
        editIndex.value = -1;
    }

    const handleDelete = (scope: any) => {
        tableData.value.splice(scope.$index, 1);
    }

    onMounted(() => {
        tableData.value = data;
        ($eventBus as any).on('partTree-change', (partData: any) => {
            console.log('part data:', partData);
            const res = partData.map((item: any, index: number) => {
                const data = { ...item, id: index };
                data.children = data.children.map((i: any) => {
                    const d = { ...i };
                    d.children = d.elements;
                    return d;
                })
                return data;
            })
            treeData.value = res;
            console.log('part res:', res);
        });
        ($eventBus as any).on('table-add', (data: any) => {
            console.log('add data:', data, toRaw(data));
            const line = toRaw(data);
            tableData.value.push(line);
        });
        ($eventBus as any).on('table-put', (data: any) => {
            const id = data.id, value = data.value;
            console.log('put data:', value, 'put id:', id, 'data:', data);
        })
    })
</script>