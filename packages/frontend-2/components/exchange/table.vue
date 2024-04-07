<template>
    <div class="page-table flex-1">
        <div class="page-table-setting">
            <el-space :size="size" spacer="|">
                <span class="icon-text">编辑工具</span>
                <el-popover
                    placement="bottom"
                    :width="140"
                    trigger="click"
                    popper-class="page-table-popper"
                >
                    <template #reference>
                        <span>
                            <i class="iconfont icon-tianjia"></i>
                            <span class="icon-text"> 插入</span>
                        </span>
                    </template>
                    <template #default>
                        <ul class="page-table-menu">
                            <li class="page-table-sub-menu">
                                <i class="iconfont icon-charuhang"></i>
                                &nbsp;&nbsp;
                                <span>插入行</span>
                                <ul class="page-table-sub-lists">
                                    <li @click="rowInsert(0)">在上方插入一行</li>
                                    <li @click="rowInsert(1)">在下方插入一行</li>
                                </ul>
                            </li>
                            <li class="page-table-sub-menu">
                                <i class="iconfont icon-charulie"></i>
                                &nbsp;&nbsp;
                                <span>插入列</span>
                                <ul class="page-table-sub-lists">
                                    <li @click="columnInsert(0)">在前方插入一列</li>
                                    <li @click="columnInsert(1)">在后方插入一列</li>
                                </ul>
                            </li>
                        </ul>
                    </template>
                </el-popover>
                <span>
                    <span @click="moveTop">
                        <i class="iconfont icon-start"></i>
                        <span class="icon-text icon-jiantou-xiangshang">上移</span>
                    </span>
                    &nbsp;
                    <span @click="moveBottom">
                        <i class="iconfont icon-jiantou_xiangshang"></i>
                        <span class="icon-text">下移</span>
                    </span>
                </span>
                <span>
                    <span class="iconfont icon-biaoqian"></span>
                    <span class="icon-text">&nbsp;编辑模式</span>
                </span>
                <span @click="showScreen = !showScreen">
                    <i class="iconfont icon-shaixuan"></i>
                    <span class="icon-text"> 筛选</span>
                </span>
                <span>
                    <i class="iconfont icon-fenzu"></i>
                    <span class="icon-text"> 分组</span>
                </span>
            </el-space>
        </div>
        <div v-if="!showTable">
            <el-upload
                ref="uploadExcelRef"
                action=""
                drag
                :auto-upload="false"
                :on-change="uploadChange"
                :limit="1"
            >
                <i class="el-icon-upload"></i>
                <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
            </el-upload>
        </div>
        <div class="page-table-content" v-else>
              <h3>{{ tableData?.sheetName || '' }}</h3>
              <el-table 
                :data="tableData?.rowData" 
                class="page-table-body"
                :row-style="tableRowStyle"
                :style='{"max-height": "calc(100vh - 130px)","overflow-y": "scroll", "width": tableWidth, "height": tableHeight}'
                :cell-style="{ padding: '0'}"
                ref="table"
                :key="tableKey"
                border
               >
                    <el-table-column
                        v-for="item in tableData.columnName"
                        :key="item.prop"
                        :label="item.label"
                        :prop="item.label"
                        >
                        <template #header>
                            <span class="editable-row">{{ item.label }}</span>
                            <el-popover
                                v-if="showScreen"
                                v-model:visible="visible[item.label]"
                                placement="top"
                                :width="400"
                                trigger="click"
                                >
                                <template #reference>
                                    <el-icon class="cursor-pointer hover:text-primary">
                                        <Filter />
                                    </el-icon>
                                </template>
                                <el-form ref="formRef" :model="form[item.label]" label-width="80px">
                                    <el-form-item label="排序：">
                                        <el-radio-group v-model="form[item.label].sortType">
                                            <el-radio label="1">升序</el-radio>
                                            <el-radio label="2">降序</el-radio>
                                        </el-radio-group>
                                    </el-form-item>
                                    <el-form-item label="筛选器：">
                                        <el-row>
                                            <el-col :span="6">
                                                <el-select
                                                    v-model="form[item.label].inputType"
                                                    placeholder="请选择"
                                                    :teleported="false"
                                                    @change="setSelector(item.label)"
                                                >
                                                    <el-option label="包含" value="1" />
                                                    <el-option label="不包含" value="2" />
                                                    <el-option label="等于" value="3" />
                                                    <el-option label="不等于" value="4" />
                                                </el-select>
                                            </el-col>
                                            <el-col :span="17" :offset="1">
                                                <el-input
                                                    v-model="form[item.label].keyword"
                                                    @input="setSelector(item.label)"
                                                />
                                            </el-col>
                                        </el-row>
                                    </el-form-item>
                                    <el-form-item>
                                        <div
                                            class="flex flex-col border border-inherit w-full p-2 max-h-40 transition simple-scrollbar overflow-y-auto"
                                        >
                                            <el-checkbox
                                                v-model="checkAll[item.label]"
                                                :indeterminate="isIndeterminate[item.label]"
                                                label="全选"
                                                @change="(val: any) => handleCheckAllChange(val, item.label)"
                                                >
                                                全选
                                            </el-checkbox>
                                            <el-checkbox-group
                                                v-model="form[item.label].typeList"
                                                class="flex flex-col"
                                                @change="(val: any) => changeChecked(val, item.label)"
                                                >
                                                <el-checkbox
                                                    v-for="(i, index) in groupList[item.label]"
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
                                        <el-button type="primary" @click="onSubmit(formRef, item.label)">
                                            确定
                                        </el-button>
                                        <el-button @click="reset(item)">重置</el-button>
                                        <el-button @click="visible[item.label] = false">取消</el-button>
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
                                @click="handleInput(scope)"
                                :title="scope.row[item.prop]"
                            >
                                <span class="editable-row-span">{{ scope.row[item.prop] }}</span>
                            </div>
                        </template>
                    </el-table-column>
               </el-table>
               <slot name="body"></slot>
        </div>
    </div>
</template>
<script setup lang="ts">
    import "~/assets/css/popper/table.scss";
    import type { FormInstance, TableInstance  } from 'element-plus'
    import { Excel, ExcelInfo, ExcelColumn } from './excel';

    interface Position{
        row: number;
        column: number;
    }

    const props = defineProps(['width', 'height', 'key']);
    const uploadExcelRef = ref();
    const table = ref<TableInstance>();
    const input = ref();
    const formRef = ref<FormInstance>();
    // 记录需要修改的表格单元格的行数及列数,并将初始值设置为边界外的值
    const editPosition = ref<Position>({
        row: -1,
        column: -1
    })
    const showTable = ref<boolean>(false);
    // 是否处于编辑状态
    const isEdit = ref<boolean>(false);
    // 总行数
    const rowCount = ref<number>(0);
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

    const checkAll = ref<{
        [prop:string]: boolean
    }>({});

    const isIndeterminate = ref<{
        [prop:string]: boolean
    }>({})

    const groupList = ref<any>({})

    const showScreen = ref<boolean>(false);

    const tableData = ref<ExcelInfo>({
        sheetName: '',
        columnName: [],
        rowData: []
    });

    let originData:ExcelInfo = {
        sheetName: '',
        columnName: [],
        rowData: []
    };

    const uploadChange = async (file: any) => {
        // 表头字段数组
        if (file.raw?.type !== 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
            && file.raw?.type !== 'application/vnd.ms-excel') {
            ElMessage.error('文件格式错误，请重新上传！')
            // 移除上传的文件
            uploadExcelRef.value!.handleRemove(file);
            return false
        }
        // 对excel文件进行处理
        try {
            const excel = new Excel(file.raw);
            // 导入文件获取数据
            const res = await excel.extractExcelToList();
            tableData.value = res;
            console.log('res:', res);
            originData = { ...res };

            res.columnName.map(({ label }) => {
                visible.value[label] = false;
                form.value[label] = {
                    sortType: '',
                    inputType: '',
                    keyword: '',
                    typeList: []
                }
                checkAll.value[label] = false;
            })
            showTable.value = true;
            rowCount.value = res.rowData?.length;
            // nextTick(() => {
            //     console.log('table:', table.value);
            //     table.value.doLayout();
            // })
        } catch (err) {
            console.log(err);
        }
    }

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
            const tmp = tableData.value?.rowData[row];
            tableData.value.rowData[row] = tableData.value.rowData[row - 1];
            tableData.value.rowData[row - 1] = tmp;
            activeRow.value--;
        }
    }

    // 单元行下移一行
    const moveBottom = () => {
        const row = activeRow.value;
        if(row < rowCount.value - 1 && row >= 0){
            const tmp = tableData.value?.rowData[row];
            tableData.value.rowData[row] = tableData.value.rowData[row + 1];
            tableData.value.rowData[row + 1] = tmp;
            activeRow.value++;
        }
    }

    // 插入一行
    const rowInsert = (position = 0) => {
        const row = activeRow.value;
        const newRow = row + position;
        const data: { [x:string]: string } = {};
        tableData.value.columnName.map(({ label }) => {
            data[label] = '';
        })
        activeRow.value++;
        tableData.value.rowData.splice(newRow, 0, data);
    }

    // 插入一列
    const columnInsert = (position = 0) => {
        const column = activeColumn.value;
        const newCol = column + position;
        const data: ExcelColumn | ExcelColumn[] = { prop: 'new col', label: 'new col', editable: false, type: 'input' };
        activeColumn.value++;
        tableData.value.columnName.splice(newCol, 0, data);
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
        tableData.value = originData;
        sortClose(item.dataKey);
        let formValue: any = {};
        tableData.value.columnName.map(({ label }) => {
            formValue[label] = {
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
        console.log('dataKey:', dataKey);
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
            tableData.value.rowData = existsList;
            sortClose(dataKey);
            return;
        }
        // 升序/降序
        if (sortType === '1') {
            tableData.value.rowData = onSort(dataKey, existsList);
        } else {
            tableData.value.rowData = onSort(dataKey, existsList).reverse();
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

    const tableWidth = computed(() => props.width ? props.width : '100%');
    const tableHeight = computed(() => props.height ? props.height : "100%");
    const tableKey = computed(() => props.key ? props.key : "");

    onMounted(() => {

    });
</script>
<style scoped>
    .page-table{
        &-setting{
            border: 1px solid #fff;
            padding: 5px 8px;
            user-select: none;
            span{
                cursor: pointer;
            }
            span.icon-text{
                font-family: 'PingFang Semibold';
                color: #000;
            }
            i.iconfont{
                color: #000;
                font-weight: bold;
            }
        }
        &-content{
            width: 100%;
            h3{
                line-height: 30px;
                text-align: center;
                vertical-align: middle;
                font-family: 'PingFang Regular';
            }
            .editable-row-span{
                display: inline-block;
                width: 150px;
                height: 30px;
                line-height: 30px;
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
    }
</style>
