<template>
    <div class="page-table h-full px-3">
        <div class="page-table-setting">
            <el-space :size="size" spacer="|">
                <span class="icon-text cursor-pointer opacity-50">编辑工具</span>
                <el-popover
                    placement="bottom"
                    :width="140"
                    trigger="click"
                    popper-class="page-table-popper"
                >
                    <template #reference>
                        <span class="icon-text cursor-pointer">
                            <i class="iconfont icon-tianjia"></i>
                            <span>插入</span>
                        </span>
                    </template>
                    <template #default>
                        <ul class="page-table-menu">
                            <li class="page-table-sub-menu">
                                <i class="iconfont icon-charuhang"></i>
                                &nbsp;&nbsp;
                                <span>插入行</span>
                                <ul class="page-table-sub-lists">
                                    <li @click="rowInsert(0)" class="hover:text-primary">在上方插入一行</li>
                                    <li @click="rowInsert(1)" class="hover:text-primary">在下方插入一行</li>
                                </ul>
                            </li>
                            <li class="page-table-sub-menu">
                                <i class="iconfont icon-charulie"></i>
                                &nbsp;&nbsp;
                                <span>插入列</span>
                                <ul class="page-table-sub-lists">
                                    <li @click="columnInsert(-1)" class="hover:text-primary">在前方插入一列</li>
                                    <li @click="columnInsert(1)" class="hover:text-primary">在后方插入一列</li>
                                </ul>
                            </li>
                        </ul>
                    </template>
                </el-popover>
                <span>
                    <span @click="moveTop" class="icon-text cursor-pointer">
                        <i class="iconfont icon-arrdown"></i>
                        <span class="icon-jiantou-xiangshang">上移</span>
                    </span>
                    &nbsp;
                    <span @click="moveBottom" class="icon-text cursor-pointer">
                        <i class="iconfont icon-arrup"></i>
                        <span>下移</span>
                    </span>
                </span>
                <span class="icon-text cursor-pointer">
                    <span class="iconfont icon-biaoqian"></span>
                    <span>编辑模式</span>
                </span>
                <span @click="showScreen = !showScreen" class="icon-text cursor-pointer">
                    <i class="iconfont icon-shaixuan"></i>
                    <span>筛选</span>
                </span>
                <span class="icon-text cursor-pointer" @click="clickClass">
                    <i class="iconfont icon-fenzu"></i>
                    <span>分组</span>
                </span>
            </el-space>
        </div>
        <div class="page-table-content" v-if="wbsContext.wbsId">
            <div v-if="!buttonClass" class="h-full">
                <el-table 
                    :data="tableData?.tableList" 
                    class="page-table-body"
                    style="height: 100%;"
                    :row-style="tableRowStyle"
                    :cell-style="{ padding: '0'}"
                    ref="table"
                    border
                >
                    <!-- <el-table-column 
                        label="elementId"
                        prop="elementId"
                        key="elementId"
                        >
                        <template #default="scope">
                            <div
                                :title="scope.row.elementId"
                            >
                                <span class="editable-row-span">{{ scope.row.elementId }}</span>
                            </div>
                        </template>
                    </el-table-column>
                    <el-table-column 
                        label="类别"
                        prop="category"
                        key="category"
                        >
                        <template #default="scope">
                            <div
                                :title="scope.row.category"
                            >
                                <span class="editable-row-span">{{ scope.row.category }}</span>
                            </div>
                        </template>
                    </el-table-column>
                    <el-table-column 
                        label="类型"
                        prop="type"
                        key="type"
                        >
                        <template #default="scope">
                            <div
                                :title="scope.row.type"
                            >
                                <span class="editable-row-span">{{ scope.row.type }}</span>
                            </div>
                        </template>
                    </el-table-column> -->
                    <el-table-column
                        v-for="(item, index) in tableData.filterHeader"
                        :key="item.prop"
                        :label="item.label"
                        :prop="item.prop"
                        >
                        <template #header>
                            <span class="editable-row">{{ item.label }}</span>
                            <el-popover
                                v-if="showScreen"
                                v-model:visible="visible[item.prop]"
                                placement="top"
                                :width="400"
                                trigger="click"
                                >
                                <template #reference>
                                    <el-icon class="cursor-pointer hover:text-primary">
                                        <Filter />
                                    </el-icon>
                                </template>
                                <el-form ref="formRef" :model="form[item.prop]" label-width="80px">
                                    <el-form-item label="排序：">
                                        <el-radio-group v-model="form[item.prop].sortType">
                                            <el-radio label="1">升序</el-radio>
                                            <el-radio label="2">降序</el-radio>
                                        </el-radio-group>
                                    </el-form-item>
                                    <el-form-item label="筛选器：">
                                        <el-row>
                                            <el-col :span="6">
                                                <el-select
                                                    v-model="form[item.prop].inputType"
                                                    placeholder="请选择"
                                                    :teleported="false"
                                                    @change="setSelector(item.prop)"
                                                >
                                                    <el-option label="包含" value="1" />
                                                    <el-option label="不包含" value="2" />
                                                    <el-option label="等于" value="3" />
                                                    <el-option label="不等于" value="4" />
                                                </el-select>
                                            </el-col>
                                            <el-col :span="17" :offset="1">
                                                <el-input
                                                    v-model="form[item.prop].keyword"
                                                    @input="setSelector(item.prop)"
                                                />
                                            </el-col>
                                        </el-row>
                                    </el-form-item>
                                    <el-form-item>
                                        <div
                                            class="flex flex-col border border-inherit w-full p-2 max-h-40 transition simple-scrollbar overflow-y-auto"
                                        >
                                            <el-checkbox
                                                v-model="checkAll[item.prop]"
                                                :indeterminate="isIndeterminate[item.prop]"
                                                label="全选"
                                                @change="(val: any) => handleCheckAllChange(val, item.prop)"
                                                >
                                                全选
                                            </el-checkbox>
                                            <el-checkbox-group
                                                v-model="form[item.prop].typeList"
                                                class="flex flex-col"
                                                @change="(val: any) => changeChecked(val, item.prop)"
                                                >
                                                <el-checkbox
                                                    v-for="(i, index) in groupList[item.prop]"
                                                    :key="index"
                                                    :label="i"
                                                >
                                                    {{ i }}
                                                </el-checkbox>
                                            <!-- <el-checkbox label="空白">空白</el-checkbox> -->
                                            </el-checkbox-group>
                                        </div>
                                    </el-form-item>
                                    <el-form-item>
                                        <el-button type="primary" @click="onSubmit(formRef, item.prop)">
                                            确定
                                        </el-button>
                                        <el-button @click="reset(item)">重置</el-button>
                                        <el-button @click="visible[item.prop] = false">取消</el-button>
                                    </el-form-item>
                                </el-form>
                            </el-popover>
                        </template>
                        <template #default="scope">
                            <div
                                v-show="isEdit"
                                :class="['editable-row']"
                            >
                                <template v-if="item.type === 'input' && (scope.$index === editPosition.row && scope.cellIndex === editPosition.column)">
                                    <el-input
                                        size="small"
                                        v-model="scope.row[item.prop]"
                                        :placeholder="`请输入${item.label}`"
                                        @blur="handleEditHide"
                                        ref="input"
                                    />
                                </template>
                            </div>
                            <div
                                v-show="scope.$index !== editPosition.row || scope.cellIndex !== editPosition.column"
                                @dblclick="handleInput(scope)"
                                :title="scope.row[item.prop]"
                            >
                                <span class="editable-row-span">{{ scope.row[item.prop] }}</span>
                            </div>
                        </template>
                    </el-table-column>
                    <template #empty>
                        <el-empty class="translate-y-[200px]">
                            <template #image>
                                <img src="~~/assets/images/model-empty.png" alt="">
                            </template>
                            <template #description>
                                <div>
                                    <p>还没有构建数据</p>
                                    <div>
                                        <el-button @click="handleDataSynchron" size="default">一键同步</el-button>
                                        <el-button @click="handleRelation" type="primary" size="default">关联模型构件</el-button>
                                    </div>
                                </div>
                            </template>
                        </el-empty>
                    </template>
               </el-table>
            </div>
            <!-- 分组列表 -->
            <el-scrollbar class="w-full h-full" v-else>
                <div 
                class="bg-white"
                >
                    <div class="m-1">
                        <ElText v-if="data[0] && data[0].category" size="large" tag="b">
                            {{ data[0].category }}
                        </ElText>
                    </div>
                    <div v-for="(single, index) in data" class="mb-1">
                        <div class="h-7 flex justify-between bg-zinc-200 py-0.5 hover:bg-primary-muted">
                            <div
                                class="flex cursor-pointer hover:bg-primary-muted flex-1"
                                @click="shrinkClick(single)"
                            >
                                <ElButton link>
                                <ElIcon v-if="shrinkList[single.id]">
                                    <ArrowDown />
                                </ElIcon>
                                <ElIcon v-else>
                                    <ArrowUp />
                                </ElIcon>
                                </ElButton>
                                <div class="text-xs mx-10 flex items-center">
                                    {{ single.titleName }}
                                </div>
                                <div class="text-xs flex items-center">
                                    数量: {{ single.children ? single.children.length : 0 }}
                                </div>
                            </div>
                        </div>
                        <ElTable
                            v-show="single.children.length"
                            ref="multipleTable"
                            :data="single.children"
                            fixed
                            :header-height="28"
                            cache="10"
                            :border="true"
                            size="small"
                            :show-overflow-tooltip="true"
                            class="transition delay-150"
                            empty-text="暂无数据"
                        >
                            <!-- 选择行 -->
                            <ElTableColumn type="selection" width="55" fixed="left" />
                            <ElTableColumn
                                v-for="(item, index) in columns"
                                :prop="item.key"
                                :key="item.key"
                            >
                                <template #header>
                                    <div class="flex items-center">
                                        <span class="mr-1">{{ item.title }}</span>
                                    </div>
                                </template>
                            </ElTableColumn>
                        </ElTable>
                    </div>
                </div>
            </el-scrollbar>
        </div>
        <el-empty class="top-[20%] relative" v-else>
            <template #image>
                <img src="~~/assets/images/template-empty.png" alt="">
            </template>
            <template #description>
                <p><span class="inline-block rounded-full border border-slate-300" style="width: 20px;height: 20px;line-height: 20px;">1</span> 选择数据交换模版或创建模版 </p>
                <p><span class="inline-block rounded-full border border-slate-300 mt-1" style="width: 20px;height: 20px;line-height: 20px;">2</span> 同步模型数据或关联模型数据</p>
            </template>
        </el-empty>
        <DialogClassDialog
            v-if="showClass"
            ref="dialogClass"
            v-model:visible="showClass"
            @classSubmit="classSubmit"
            />
        <DialogProjectDialog
            ref="projectDialog"
            v-model:projectVisible="showProjectDialog"
        />
    </div>
</template>
<script setup lang="ts">
    import "~/assets/css/popper/table.scss";
    import type { FormInstance, TableInstance } from 'element-plus'
    import { FetchService } from "~~/lib/server/fetch/service";

    interface Position{
        row: number;
        column: number;
    }

    const props = defineProps(['width', 'height', 'key', 'minHeight', 'minWidth', 'maxHeight', 'maxWidth']);
    
    const { $eventBus } = useNuxtApp();

    const wbsContext = useWbsContext().value;

    const fetchService = new FetchService();

    const uploadExcelRef = ref();
    const table = ref<TableInstance>();
    const input = ref();
    const multipleTable = ref();
    const formRef = ref<FormInstance>();

    // 记录需要修改的表格单元格的行数及列数,并将初始值设置为边界外的值
    const editPosition = ref<Position>({
        row: -1,
        column: -1
    })

    const showClass = ref<boolean>(false);
    const buttonClass = ref<boolean>(false);
    const data = ref<any>();
    const shrinkList = ref<any>();

    const showTable = ref<boolean>(false);
    // 是否处于编辑状态
    const isEdit = ref<boolean>(false);
    // 被选中的行数
    const activeRow = ref<number>(-1);
    // 被选中的列数
    const activeColumn = ref<number>(-1);
    // 滚动条位置
    const scrollHeight = ref<number>(0);
    // 控制筛选框是否显示
    const visible = ref<{
        [prop:string]: boolean
    }>({});

    const form = ref<any>({});
    const dialogClass = ref();
    const projectDialog = ref();

    const checkAll = ref<{
        [prop:string]: boolean
    }>({});

    const isIndeterminate = ref<{
        [prop:string]: boolean
    }>({})

    const groupList = ref<any>({})

    const showScreen = ref<boolean>(false);
    const showProjectDialog = ref<boolean>(false);

    // const tableData = ref<ExcelInfo>({
    //     sheetName: '',
    //     columnName: [],
    //     rowData: []
    // });
    const tableData = useModelTableData().value;

    // 表单数据的备份
    let originData = {
        columnName: [],
        rowData: []
    };

    // 设置被单击的单元行的背景色
    const tableRowStyle = ({row, rowIndex}: {row: string, rowIndex: number}) => {
        if(rowIndex === activeRow.value){
            return { backgroundColor: '#f5f7fa' }
        }
    }

    // 单元行上移一行
    const moveTop = () => {
        const row = activeRow.value;
        if(row > 0){
            const tmp = tableData.tableList[row];
            tableData.tableList[row] = tableData.tableList[row - 1];
            tableData.tableList[row - 1] = tmp;
            activeRow.value--;
        }
    }

    // 单元行下移一行
    const moveBottom = () => {
        const row = activeRow.value;
        if(row < tableData.tableList.length - 1 && row >= 0){
            const tmp = tableData.tableList[row];
            tableData.tableList[row] = tableData.tableList[row + 1];
            tableData.tableList[row + 1] = tmp;
            activeRow.value++;
        }
    }

    // 插入一行
    const rowInsert = (position = 0) => {
        const row = activeRow.value;
        const newRow = row + position;
        const data: { [x:string]: string } = {};
        data.elementId = '';
        data.category = '';
        data.type = '';
        tableData.filterHeader.map((item: any) => {
            data[item.prop] = '空值';
        })
        if(activeRow.value >= newRow){
            activeRow.value++;
        }
        tableData.tableList.splice(newRow, 0, data);
    }

    // 插入一列
    const columnInsert = (position = 1) => {
        const column = activeColumn.value;
        const newCol = column + position;
        const data = { prop: 'new col', label: 'new col', editable: false, type: 'input' };
        if(activeColumn.value < newCol){
            activeColumn.value++;
        }
        console.log('column:', column, 'newCol:', newCol);
        tableData.filterHeader.splice(newCol, 0, data);
    }

    const handleInput = (scope: { $index: number, cellIndex: number }) => {
        activeRow.value = scope.$index;
        activeColumn.value = scope.cellIndex;
        isEdit.value = true;
        editPosition.value = {
            row: scope.$index,
            column: scope.cellIndex
        }
        nextTick(() => {
            // 单击单元格切换为输入框后聚焦
            input.value[0].focus();
        })
    }

    const handleEditHide = () => {
        isEdit.value = false;
        editPosition.value = {
            row: -1,
            column: -1
        }
    }

    const handleDataSynchron = async () => {
        
    }

    const handleRelation = () => {
        showProjectDialog.value = true;
    }

    // 关闭搜索弹窗
    const sortClose = (dataKey: string) => {
        visible.value[dataKey] = false;
    }

    // 校验字符串是否存在且是否为空
    const isNonEmptyString = (str: string | []) => {
        return str && typeof str === 'string' ? str.trim()?.length > 0 : str[0]?.length > 0;
    }
    
    // 重置
    const reset = (item: any) => {
        console.log('tableData:', tableData, 'item:', item);
        tableData.tableList = originData.rowData;
        sortClose(item.dataKey);
        let formValue: any = {};
        tableData.filterHeader.map((item: any) => {
            formValue[item.prop] = {
                sortType: '',
                keyword: '',
                inputType: '',
                typeList: []
            }
        })
        form.value = formValue;
    }

    // 公共排序
    const onSort = (dataKey: string, existsList: any) => {
        return existsList
            .slice()
            .sort(function (a: { [x: string]: any }, b: { [x: string]: any }) {
                const A = a[dataKey];
                const B = b[dataKey];
                /// 检查是否为空值
                if (A === '' || B === '') {
                    return A === '' ? 1 : -1;
                }

                // 检查是否为 undefined
                if (A === undefined || B === undefined) {
                    return A === undefined ? 1 : -1;
                }

                // 检查是否为 null
                if (A === null || B === null) {
                    return AbortController === null ? 1 : -1;
                }

                // 检查是否为数字
                const aIsNumeric = !isNaN(parseFloat(A)) && isFinite(A);
                const bIsNumeric = !isNaN(parseFloat(B)) && isFinite(B);
                if (aIsNumeric && bIsNumeric) {
                    return parseFloat(A) - parseFloat(B);
                }

                // 默认情况下，按照字典顺序排序
                return A.localeCompare(B);
            })
    }

    // 过滤弹窗提交
    const onSubmit = async (formEl: FormInstance | undefined, dataKey: string) => {
        // if (!formEl) return
        // 点击提交时 过滤
        console.log('dataKey:', dataKey, 'formData:', form.value);
        const formData = form.value;
        const { sortType, keyword, inputType, typeList } = formData[dataKey];
        const isKeyword = isNonEmptyString(keyword);
        if (!sortType && !isKeyword) {
            ElMessage({
                message: '请至少选择一种条件筛选',
                type: 'warning'
            });
            return;
        }

        if (isKeyword && typeList.length === 0) {
            ElMessage({
                message: '请勾选选择器结果',
                type: 'warning'
            });
            return;
        }

        let existsList = [ ...originData.rowData ];
        // 选择器筛选
        for (const formDataKey in formData) {
            const i = formData[formDataKey];
            // 历史选择器条件筛选
            if (isNonEmptyString(i.keyword) && i.inputType && i.typeList.length > 0) {
                switch (i.inputType) {
                    case '1':
                        existsList = existsList.slice().filter((item: any) => {
                            const str = item[dataKey];
                            if (i.typeList.includes('空白')) {
                                return typeof str === 'string' ? i.typeList.includes(str) || str.replace(/\s/g, '').length === 0 : false;
                            } else {
                                return typeof str === 'string' ? i.typeList.includes(str) : false
                            }
                        })
                        break
                    case '2':
                        existsList = existsList.slice().filter((item: any) => {
                            const str = item[dataKey];
                            if (i.typeList.includes('空白')) {
                                return typeof str === 'string' ? !i.typeList.includes(str) && str.replace(/\s/g, '').length !== 0 : false;
                            } else {
                                return typeof str === 'string' ? !i.typeList.includes(str) : false
                            }
                        })
                        break
                    case '3':
                        existsList = existsList.slice().filter((item: any) => {
                            const str = item[dataKey];
                            if (i.typeList.includes('空白')) {
                                return typeof str === 'string' ? str.replace(/\s/g, '').length === 0 : false;
                            } else {
                                return typeof str === 'string' ? str === str : false
                            }
                        })
                        break
                    case '4':
                        existsList = existsList.slice().filter((item: any) => {
                            const str = item[dataKey];
                            if (i.typeList.includes('空白')) {
                                return typeof str === 'string' ? str.replace(/\s/g, '').length !== 0 : false;
                            } else {
                                return typeof str === 'string' ? str !== str : false
                            }
                        })
                        break
                }
            }
        }

        // 当没有选择排序方式时直接返回
        if (!sortType) {
            tableData.tableList = existsList;
            sortClose(dataKey);
            return;
        }
        // 升序/降序
        if (sortType === '1') {
            tableData.tableList = onSort(dataKey, existsList);
        } else {
            tableData.tableList = onSort(dataKey, existsList).reverse();
        }
        sortClose(dataKey);
    }

    // 筛选器全选回调
    const handleCheckAllChange = (val: any, key: string) => {
        // console.log(val, '全选value')
        form.value[key].typeList = val ? groupList.value[key] : [];
        isIndeterminate.value[key] = false;
    }

    // 手动勾选回调
    const changeChecked = (value: any, key: string) => {
        // console.log(value, '勾选value')
        const checkedCount = value.length;
        checkAll.value[key] = checkedCount === groupList.value[key].length;
        isIndeterminate.value[key] = checkedCount > 0 && checkedCount < groupList.value[key].length;
    }

    // 选择类型 和输入框值改变时回调
    const setSelector = (dataKey: string) => {
        const { keyword, inputType } = form.value[dataKey];
        const isKeyword = isNonEmptyString(keyword);
        if (!inputType || !isKeyword) {
            groupList.value[dataKey] = [];
            return;
        }

        let existsList = originData.rowData;
        // 1. 包含  2. 不包含 3.等于 4. 不等于
        if (isKeyword) {
            const keywordString = typeof keyword === "string" ? keyword.trim() : '';
            switch (inputType) {
                case '1':
                    existsList = existsList.slice().filter((item: any) => {
                        const str = item[dataKey];
                        return typeof str === 'string' ? str.includes(keywordString) : false;
                    })
                    break
                case '2':
                    existsList = existsList.slice().filter((item: any) => {
                        const str = item[dataKey];
                        return typeof str === 'string' ? str.includes(keywordString) : true;
                    })
                    break
                case '3':
                    existsList = existsList.slice().filter((item: any) => {
                        const str = item[dataKey];
                        return typeof str === 'string' ? str === keywordString : false;
                    })
                    break
                case '4':
                    existsList = existsList.slice().filter((item: any) => {
                        const str = item[dataKey];
                        return typeof str === 'string' ? str === keywordString : true;
                    })
                    break
            }
            let arr = existsList.map((item: any) => {
                return item[dataKey];
            })
            arr = arr.length > 0 ? [...arr, '空白'] : [];
            arr = arr.filter((item: any) => item);
            groupList.value[dataKey] = Array.from(new Set(arr));
        }
    }

    // 打开关闭分组
    const shrinkClick = (item: any) => {
        shrinkList.value[item.id] = !shrinkList.value[item.id]
    }

    // 分类成组
    const clickClass = () => {
        // 当取消选中, 还原数据
        if (buttonClass.value) {
            data.value = tableData.tableList
            showClass.value = false
            buttonClass.value = false
            // 取消时重置选中
            shrinkList.value = []
        } else {
            showClass.value = true
        }
        // 重置勾选
        // rightButtonIds.value = []
    }


    // 分类成组确认
    const classSubmit = (val: any) => {
        console.log('data:', val);
        const { header, type, groupLength, startValue, endValue, groupNum, groupList } = val
        let result: any = []
        if (!header) {
            ElMessage({
                message: '请选择分组目标',
                type: 'warning'
            })
            return
        }
        if (!type) {
            ElMessage({
                message: '请选择分组类型',
                type: 'warning'
            })
            return
        }
        // 根据header key 重新整理数据结构
        // type : 2- 按照相同值整理归纳
        const list = onSort(header, tableData.tableList)

        if (header) {
            if (type === '2') {
                const headerName = tableData.filterHeader.find((x: any) => x.value === header).name
                const alikeJson: any = {}
                list.forEach((item: any) => {
                    if (alikeJson[item[header]]) {
                        alikeJson[item[header]].push(item)
                    } else {
                        alikeJson[item[header]] = [item]
                    }
                })
                result = Object.values(alikeJson).reduce((acc: any, curr: any) => {
                    // shrinkList.value[curr.id] = false
                    const titleName = `${headerName}： ${curr[0][header]}`
                    acc.push({ ...curr[0], children: curr, titleName })
                    return acc
                }, [])
                result = onSort(header, result)
            } else if (type === '3') {
                if (!groupList) {
                    ElMessage({
                        message: '请输入区间段分组长度',
                        type: 'warning'
                    })
                    return
                }
                const isSome = groupList.some((item: any) => {
                    return item.start === '' || item.end === ''
                })
                if (isSome) {
                    ElMessage({
                        message: '请正确输入区间段分组长度',
                        type: 'warning'
                    })
                    return
                }
                const headerName = tableData.filterHeader.find((x: any) => x.value === header).name
                let intervals = []
                // groupList 每一个子集代表一个区间
                intervals = groupList.map((item: any) => {
                    const arr = list.filter((i: any) => {
                    return (
                        Number(i[header]) >= Number(item.start) &&
                        Number(i[header]) <= Number(item.end)
                    )
                    })
                    if (arr.length) {
                        arr[0] = { ...arr[0], numberRange: `${item.start} ~ ${item.end}` }
                    }
                    return arr
                })
                intervals = intervals.filter((item: any) => item && item.length > 0)
                result = Object.values(intervals).reduce((acc: any, curr: any) => {
                    const titleName = `${headerName}： ${curr[0].numberRange}`
                    acc.push({ ...curr[0], children: curr, titleName })
                    return acc
                }, [])
            }
        }
        data.value = result
        console.log('result:', result);
        buttonClass.value = true
        dialogClass.value && dialogClass.value.closeDialog()
    }

    // 表头
    const columns = computed(() => {
        form.value = []
        return tableData.filterHeader.map((item: any, index: number) => {
            // 每次Header改变时都重新计算form
            form.value[item.value] = JSON.parse(JSON.stringify({
                sortType: '',
                keyword: '',
                inputType: '',
                typeList: []
            }))

            groupList.value[item.value] = []
            isIndeterminate.value[item.value] = false
            checkAll.value[item.value] = false

            return {
                title: item.name,
                key: item.value,
                dataKey: item.value
            }
        })
    })

    onMounted(() => {
        console.log('columns:', columns);
        ($eventBus as any).on('changeColumn', (cols = []) => {
            showTable.value = true;
            console.log('cols:', cols);
            const columns = cols.map((item: any) => {
                return { prop: item.value, label: item.value, value: item.value, name: item.value, type: 'input', editable: false }
            })
            columns.map(({ prop }) => {
                visible.value[prop] = false;
                form.value[prop] = {
                    sortType: '',
                    inputType: '',
                    keyword: '',
                    typeList: []
                }
                checkAll.value[prop] = false;
            })
            originData.columnName = columns as any;
            tableData.filterHeader = columns;
            console.log('table columns:', columns);
        });
        ($eventBus as any).on('init-formValue', () => {
            console.log('filterHeader:', tableData.filterHeader);
            tableData.filterHeader.map((item: string) => {
                visible.value[item] = false;
                checkAll.value[item] = false;
                form.value[item] = {
                    sortType: '',
                    inputType: '',
                    keyword: '',
                    typeList: []
                };
                checkAll.value[item] = false;
            })
        })
    });
</script>
<style scoped>
    .page-table{
        /* min-height: 800px; */
        height: 100%;
        &-setting{
            border: 1px solid #fff;
            padding: 5px 8px;
            user-select: none;
            span.icon-text{
                color: #000;
                span{
                    padding-left: 4px;
                }
                &:hover{
                    color: #3b82f6;
                    i{
                        color: #3b82f6;
                    }
                }
            }
            i.iconfont{
                color: #000;
                font-weight: bold;
            }
        }
        &-content{
            height: calc(100% - 36px);
            h3{
                line-height: 30px;
                text-align: center;
                vertical-align: middle;
            }
            .editable-row-span{
                line-height: 40px;
                overflow: hidden;
                text-overflow: ellipsis;
                word-break: break-all;
                white-space: nowrap;
            }
            .page-table-body{
                user-select: none;
                .row-active{
                    background-color: #f5f7fa;
                }
                .cell{
                    color: #000;
                }
            }
        }
        :deep(){
            .el-empty__description{
                margin-top: 0;
            }
            .el-table__empty-text{
                line-height: 30px;
            }
        }
    }
</style>
