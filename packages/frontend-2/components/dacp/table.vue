<template>
    <div v-show="tourState.isShowTable" class="absolute bottom-0 left-0 right-0 z-20 px-2 bg-white min-h-[10rem]"
        :style="{ height: tableHeight + 'px' }">
        <div class="resizer" @mousedown="startResize"></div>
        <div class="h-6 flex p-2 bg-white">
            <div class="pr-5 flex items-center">
                <ElIcon>
                    <Tickets />
                </ElIcon>
                <span class="text-xs">数据视图</span>
            </div>
            <div class="solidX"></div>
            <!-- <div
        v-show="!buttonClass"
        :class="`mr-10 flex items-center cursor-pointer hover:text-primary ${
          showSelect ? 'text-primary' : ''
        }`"
        @click="clickSelect"
      >
        <ElIcon v-if="showSelect"><View /></ElIcon>
        <ElIcon v-else><Hide /></ElIcon>
        <span class="text-xs">显示/隐藏</span>
      </div> -->
            <div v-show="!buttonClass" :class="`mr-10 flex items-center cursor-pointer hover:text-primary ${showScreen ? 'text-primary' : ''
                }`" @click="clickScreen">
                <ElIcon>
                    <Filter />
                </ElIcon>
                <span class="text-xs">筛选</span>
            </div>
            <div :class="`mr-10 flex items-center cursor-pointer hover:text-primary ${buttonClass ? 'text-primary' : ''
                }`" @click="clickClass">
                <ElIcon>
                    <Memo />
                </ElIcon>
                <span class="text-xs">分类成组</span>
            </div>
            <div :class="`mr-10 flex items-center cursor-pointer hover:text-primary ${showTint ? 'text-primary' : ''
                }`" @click="setModelColoer">
                <ElIcon>
                    <BrushFilled />
                </ElIcon>
                <span class="text-xs">着色</span>
            </div>
            <div class="mr-10 flex items-center cursor-pointer hover:text-primary">
                <ElIcon>
                    <Download />
                </ElIcon>
                <span class="text-xs">导入模板</span>
            </div>
            <div class="mr-10 flex items-center cursor-pointer hover:text-primary">
                <ElIcon>
                    <Upload />
                </ElIcon>
                <span class="text-xs" @click="exportExcelButtonClick">导出Excel</span>
            </div>
        </div>
        <ElAutoResizer :style="{ height: tableHeight - 38 + 'px' }" class="transition simple-scrollbar overflow-y-auto">
            <template #default="{ height, width }">
                <ElTable v-if="!buttonClass" ref="multipleTable" :data="data" style="width: 100%" :height="height" fixed
                    :header-height="28" cache="10" :border="true" size="small" :show-overflow-tooltip="true"
                    :row-key="getRowKeys" empty-text="暂无数据" class="bg-white" @select="handleSelectionChange"
                    @select-all="handleSelectionChange" @row-dblclick="dblclick" @contextmenu="onContextMenu($event)">
                    <!-- 选择行 -->
                    <ElTableColumn v-if="columns && columns.length > 0" type="selection" width="55" fixed="left" />
                    <!-- 第一层表头 -->
                    <!-- <el-table-column
            v-if="columns && columns.length > 0"
            prop="id"
            width="220"
            label="ID"
          /> -->
                    <ElTableColumn v-for="(item, index) in columns" :prop="item.key" :width="item.width">
                        <template #header>
                            <div class="flex items-center">
                                <span class="mr-1">{{ item.title }}</span>
                                <ElPopover v-if="showScreen" v-model:visible="visible[item.dataKey]" placement="top"
                                    :width="400" trigger="click">
                                    <template #reference>
                                        <ElIcon class="cursor-pointer hover:text-primary">
                                            <Filter />
                                        </ElIcon>
                                    </template>
                                    <ElForm ref="formRef" :model="form[item.dataKey]" label-width="80px">
                                        <ElFormItem label="排序：">
                                            <ElRadioGroup v-model="form[item.dataKey].sortType">
                                                <ElRadio label="1">升序</ElRadio>
                                                <ElRadio label="2">降序</ElRadio>
                                            </ElRadioGroup>
                                        </ElFormItem>
                                        <ElFormItem label="筛选器：">
                                            <ElRow>
                                                <ElCol :span="6">
                                                    <ElSelect v-model="form[item.dataKey].inputType" placeholder="请选择"
                                                        :teleported="false" @change="setSelector(item.dataKey)">
                                                        <ElOption label="包含" value="1" />
                                                        <ElOption label="不包含" value="2" />
                                                        <ElOption label="等于" value="3" />
                                                        <ElOption label="不等于" value="4" />
                                                    </ElSelect>
                                                </ElCol>
                                                <ElCol :span="17" :offset="1">
                                                    <ElInput v-model="form[item.dataKey].keyword"
                                                        @input="setSelector(item.dataKey)"></ElInput>
                                                </ElCol>
                                            </ElRow>
                                        </ElFormItem>

                                        <ElFormItem>
                                            <div
                                                class="flex flex-col border border-inherit w-full p-2 max-h-40 transition simple-scrollbar overflow-y-auto">
                                                <ElCheckbox v-model="checkAll[item.dataKey]"
                                                    :indeterminate="isIndeterminate[item.dataKey]" label="全选"
                                                    @change="(val: any) => handleCheckAllChange(val, item.dataKey)">
                                                    全选
                                                </ElCheckbox>
                                                <ElCheckboxGroup v-model="form[item.dataKey].typeList" class="flex flex-col"
                                                    @change="(val: any) => changeChecked(val, item.dataKey)">
                                                    <ElCheckbox v-for="(i, index) in groupList[item.dataKey]" :key="index"
                                                        :label="i">
                                                        {{ i }}
                                                    </ElCheckbox>
                                                    <!-- <el-checkbox label="空白">空白</el-checkbox> -->
                                                </ElCheckboxGroup>
                                            </div>
                                        </ElFormItem>
                                        <ElFormItem>
                                            <ElButton type="primary" @click="onSubmit(formRef, item.dataKey)">
                                                确定
                                            </ElButton>
                                            <ElButton @click="reset(item)">重置</ElButton>
                                            <ElButton @click="visible[item.dataKey] = false">取消</ElButton>
                                        </ElFormItem>
                                    </ElForm>
                                </ElPopover>
                            </div>
                        </template>
                    </ElTableColumn>
                    <ElTableColumn v-if="showTint && columns && columns.length > 0" width="60" label="着色" fixed="right">
                        <template #default="scope">
                            <ElColorPicker v-model="columnColor[scope.row.id]"
                                @change="(value: string, row: any) => colorChange(value, scope)" />
                        </template>
                    </ElTableColumn>
                </ElTable>
                <!-- 分组列表 -->
                <div v-else class="bg-white">
                    <div class="m-1">
                        <ElText v-if="data[0] && data[0].category" size="large" tag="b">
                            {{ data[0].category }}
                        </ElText>
                    </div>
                    <div v-for="(single, index) in data" class="mb-1">
                        <div class="flex justify-between bg-zinc-200 py-0.5 hover:bg-primary-muted">
                            <div class="flex cursor-pointer hover:bg-primary-muted flex-1" @click="shrinkClick(single)">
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
                            <div class="flex items-center mr-4">
                                <ElButton type="primary" link @click.stop="setIsolate(single)">
                                    {{ isIsolateList[single.id] ? '取消隔离' : '隔离' }}
                                </ElButton>
                                <ElButton type="primary" link @click.stop="setHide(single)">
                                    {{ isHideList[single.id] ? '显示' : '隐藏' }}
                                </ElButton>
                                <div v-show="showTint" class="flex items-center ml-4">
                                    <span class="text-xs">着色</span>
                                    <ClientOnly>
                                        <ElColorPicker :id="single.id" ref="colorPicker" v-model="groupColor[single.id]"
                                            @change="(value: string, row: any) => groupColorChange(value, single)" />
                                    </ClientOnly>
                                </div>
                            </div>
                        </div>
                        <ElTable v-show="single.children && shrinkList[single.id]" ref="multipleTable"
                            :data="single.children" style="width: 100%" fixed :header-height="28" cache="10" :border="true"
                            size="small" :show-overflow-tooltip="true" :row-key="getRowKeys" class="transition delay-150"
                            empty-text="暂无数据" @select="handleSelectionChange" @select-all="handleAllSelectionChange"
                            @row-dblclick="dblclick">
                            <ElTableColumn v-for="(item, index) in columns" :prop="item.key" :width="item.width">
                                <template #header>
                                    <div class="flex items-center">
                                        <span class="mr-1">{{ item.title }}</span>
                                    </div>
                                </template>
                            </ElTableColumn>
                            <ElTableColumn v-if="showTint && columns && columns.length > 0" width="60" label="着色"
                                fixed="right">
                                <template #default="scope">
                                    <ElColorPicker v-model="columnColor[scope.row.id]"
                                        @change="(value: string, row: any) => colorChange(value, scope)" />
                                </template>
                            </ElTableColumn>
                        </ElTable>
                    </div>
                </div>
            </template>
        </ElAutoResizer>
        <!-- 分类成组弹窗 -->
        <DialogClassDialog v-if="showClass" ref="dialogClass" v-model:visible="showClass" @classSubmit="classSubmit" />

        <ElDialog v-model="dialogVisible" title="导出Excel" width="20%" :style="{ top: '35%' }">
            <span>请输入excel名称</span>
            <ElInput v-model="filename" placeholder="请输入文件名"></ElInput>
            <template #footer>
                <span class="dialog-footer">
                    <ElButton @click="dialogVisible = false">取消</ElButton>
                    <ElButton type="primary" @click="exportExcel">确定</ElButton>
                </span>
            </template>
        </ElDialog>
        <!-- 右键弹窗 -->
        <ViewerRightButton ref="rightButton" />
    </div>
</template>
<script setup lang="ts">
import type { FormInstance, FormRules } from 'element-plus'
import { useFilterUtilities, useSelectionUtilities } from '~~/lib/viewer/composables/ui'
import {
    useInjectedViewer,
    useInjectedViewerState
} from '~~/lib/viewer/composables/setup'
import { getRandomColor } from '~~/lib/viewer/helpers/comments'
import ExcelJS from 'exceljs'

const tourState = useTourStageState()
const tableData =
    (useModelTableData().value as {
        filterHeader: { name: string; value: string }[]
        tableList: any
    }) || []

interface menuStatus {
    type: string | null | undefined
    header: string | null | undefined
}

const { instance } = useInjectedViewer()
const {
    ui: { columnColor, tableHeight },
    viewer: { instance: instanceState }
} = useInjectedViewerState()
const {
    hideObjects,
    showObjects,
    filters: { isolatedObjectIds, hiddenObjectIds }
} = useFilterUtilities()
const { setSelectionFromObjectIds } = useSelectionUtilities()
const formRef = ref<FormInstance>()
const form = ref([]) as any
const data = ref([]) as any
const visible = ref([]) as any
const showTint = ref(false)
const showScreen = ref(false)
const showClass = ref(false)
const buttonClass = ref(false)
const shrinkList = ref([]) as any
const classifyStatus = ref(<menuStatus>{
    type: null,
    header: null
})
const dialogClass = ref()
const dialogVisible = ref(false)
const filename = ref('默认名')
const startY = ref(0)
const startHeight = ref(0)
const groupList = ref([]) as any
const isIndeterminate = ref([]) as any
const checkAll = ref([]) as any
const isIsolateList = ref([]) as any
const isHideList = ref([]) as any
const groupColor = ref([]) as any

//用户数据反显(默认选中）
const multipleTable = ref()
const colorPicker = ref()
const rightButton = ref()
const rightButtonIds = ref()

watch(
    () => data.value,
    (newVal) => {
        newVal.forEach((item: any) => {
            columnColor.value[item.id] = getRandomColor()
        })
        setModelColoerList(showTint.value)
    },
    { deep: true }
)

watch(
    () => showTint.value,
    (newVal) => {
        setModelColoerList(newVal)
    },
    { deep: true }
)

watch(
    () => tableData.filterHeader,
    (newVal) => {
        // 当改变时关闭分组
        showClass.value = false
        buttonClass.value = false
        data.value = newVal.length > 0 ? tableData.tableList : []
    }
)

// 右键选择
const onContextMenu = (e: MouseEvent) => {
    //prevent the browser's default menu
    e.preventDefault()
    const ids = rightButtonIds.value
    // 没有选择数据时弹窗提示
    if (!ids || ids.length <= 0) {
        ElMessage({
            message: '请选择数据后再进行右键操作',
            type: 'warning'
        })
        return
    }
    // 打开弹窗
    rightButton.value &&
        rightButton.value.setState({
            optionsComponentX: e.x,
            optionsComponentY: e.y,
            rightMenushow: true,
            ids
        })
}

// 显示/隐藏
const setHide = (item: any) => {
    const { children, id } = item
    if (isHideList.value[id]) {
        hiddenObjectIds.value = []
    } else {
        const arr = children.map((i: any) => {
            return i.id
        })

        hiddenObjectIds.value = arr
    }
    const isHide = isHideList.value[id]
    isHideList.value = []
    isHideList.value[id] = !isHide
}

// 隔离/取消隔离
const setIsolate = (item: any) => {
    const { children, id } = item
    if (isIsolateList.value[id]) {
        isolatedObjectIds.value = []
    } else {
        const arr = children.map((i: any) => {
            return i.id
        })

        isolatedObjectIds.value = arr
    }
    const isIsolate = isIsolateList.value[id]
    isIsolateList.value = []
    isIsolateList.value[id] = !isIsolate
}

const setModelColoerList = (newVal: boolean) => {
    instance.selection.resetColor()
    instance.selection.clearChangedColorObj()
    if (newVal) {
        // 打开时分配颜色
        const arr = columnColor.value
        const groups = []
        for (const key in arr) {
            groups.push({ objectIds: [key], color: arr[key] })
        }
        instance.selection.setUserObjectColors(groups)
    }
}

// 每一行 双击事件
const dblclick = (rew: any, column: any) => {
    const { id } = rew
    if (!id) return
    instanceState.zoom([id])
    setSelectionFromObjectIds([id])
}

const shrinkClick = (item: any) => {
    shrinkList.value[item.id] = !shrinkList.value[item.id]
}

// 分类成组确认
const classSubmit = (val: any) => {
    const { header, type, groupLength, startValue, endValue, groupNum, groupList } = val
    let result: any = []
    classifyStatus.value.type = type ? (type as string) : null
    classifyStatus.value.header = header ? (header as string) : null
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
        // if (type === '1') {
        //   const extent = Number(groupLength)
        //   if (!extent) {
        //     ElMessage({
        //       message: '请输入正确的分组长度',
        //       type: 'warning'
        //     })
        //     return
        //   }
        //   const segments = []
        //   for (let i = 0; i < list.length; i += extent) {
        //     segments.push(list.slice(i, i + extent))
        //   }
        //   result = segments.reduce((acc: any, curr: any) => {
        //     shrinkList.value[curr.id] = false
        //     acc.push({ ...curr[0], children: curr })
        //     return acc
        //   }, [])
        // } else
        if (type === '2') {
            const headerName = tableData.filterHeader.find((x) => x.value === header).name
            const alikeJson: any = {}
            list.forEach((item: any) => {
                if (alikeJson[item[header]]) {
                    alikeJson[item[header]].push(item)
                } else {
                    alikeJson[item[header]] = [item]
                }
            })
            result = Object.values(alikeJson).reduce((acc: any, curr: any) => {
                shrinkList.value[curr.id] = false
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
            const headerName = tableData.filterHeader.find((x) => x.value === header).name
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
    buttonClass.value = true
    dialogClass.value && dialogClass.value.closeDialog()
}

// 筛选按钮
const clickScreen = () => {
    showScreen.value = !showScreen.value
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
}
//导出Excel按钮
const exportExcelButtonClick = () => {
    if (!data.value || data.value.length === 0) {
        ElMessage({
            message: '暂无数据',
            type: 'error'
        })
        return
    }
    dialogVisible.value = true
}
// 导出excel
const exportExcel = async () => {
    //目前展示的数组
    const list = data.value

    dialogVisible.value = false
    //表头,value
    const headers = tableData.filterHeader.map((item: any) => item.value)
    //展示用表头
    const transformedData = [tableData.filterHeader.map((item: any) => item.name)]
    const colorRowNumber: number[] = []
    //如果是分类成组状态,
    if (
        classifyStatus.value.type &&
        classifyStatus.value.type === '2' &&
        classifyStatus.value.header
    ) {
        for (const oneGroup of list) {
            //第一行 第一个,第二个单元格显示 分组的表头属性和数量(children.length)
            const titleRow = []
            const headerName = tableData.filterHeader.find(
                (x) => x.value === classifyStatus.value.header
            ).name
            titleRow.push(headerName + ': ' + oneGroup[classifyStatus.value.header])
            titleRow.push('数量:' + String(oneGroup.children.length))
            for (let index = 0; index < headers.length - 2; index++) {
                titleRow.push('')
            }
            transformedData.push(titleRow)
            colorRowNumber.push(transformedData.length - 1)

            //后面直接展示chiled中内容
            transformedData.push(
                ...oneGroup.children.map((obj: { [x: string]: any }) =>
                    headers.map((header) => {
                        if (obj[header]) {
                            return obj[header]
                        } else {
                            return ''
                        }
                    })
                )
            )
        }
    } else if (
        classifyStatus.value.type &&
        classifyStatus.value.type === '1' &&
        classifyStatus.value.header
    ) {
        for (const oneGroup of list) {
            //第一行 显示名称 显示数量(children.length)
            const titleRow = []
            titleRow.push('名称: ' + oneGroup.family)
            titleRow.push('数量:' + String(oneGroup.children.length))
            for (let index = 0; index < headers.length - 2; index++) {
                titleRow.push('')
            }
            transformedData.push(titleRow)
            colorRowNumber.push(transformedData.length - 1)

            //后面直接展示chiled中内容
            transformedData.push(
                ...oneGroup.children.map((obj: { [x: string]: any }) =>
                    headers.map((header) => {
                        if (obj[header]) {
                            return obj[header]
                        } else {
                            return ''
                        }
                    })
                )
            )
        }
    } else {
        transformedData.push(
            ...list.map((obj: { [x: string]: any }) =>
                headers.map((header) => {
                    if (obj[header]) {
                        return obj[header]
                    } else {
                        return ''
                    }
                })
            )
        )
    }
    console.log(list)
    console.log(transformedData)
    const workbook = new ExcelJS.Workbook()
    const worksheet = workbook.addWorksheet('Sheet1')

    // 添加数据
    transformedData.forEach((row, i) => {
        worksheet.addRow(row)
        if (colorRowNumber.includes(i)) {
            row.forEach((value, j) => {
                worksheet.getRow(i + 1).getCell(j + 1).fill = {
                    type: 'pattern',
                    pattern: 'solid',
                    fgColor: { argb: 'FFC0C0C0' } // 浅灰色
                }
            })
        }
    })

    // 计算每列的最大长度
    const colWidth = transformedData[0].map((_, i) =>
        Math.max(...transformedData.map((row) => row[i].toString().length))
    )

    // 设置列宽
    colWidth.forEach((width, i) => {
        worksheet.getColumn(i + 1).width = Math.max(10, width * 1.2) // 假设每个字符的宽度为1.2个单位
    })

    // 保存为Excel文件
    const buffer = await workbook.xlsx.writeBuffer()
    // 创建一个 Blob 对象
    const blob = new Blob([buffer], { type: 'application/octet-stream' })
    // 创建一个 URL 对象
    const url = URL.createObjectURL(blob)
    // 创建一个 a 标签
    const a = document.createElement('a')
    a.href = url
    a.download = filename.value + '.xlsx'
    // 触发 a 标签的 click 事件来下载文件
    a.click()
    // 释放 URL 对象
    URL.revokeObjectURL(url)
}

// 着色
const setModelColoer = async () => {
    showTint.value = !showTint.value
    if (!showTint.value) {
      instance.selection.resetColor()
      instance.selection.clearChangedColorObj()
    }
}

// 单个着色
const colorChange = (value: string, scope: any) => {
    if (value) {
        const id = scope.row.id
        const objectIds = [id]
        // 先保存着色
        columnColor.value[id] = value
        const groups = []
        // 设置已保存的颜色
        for (const key in columnColor.value) {
            groups.push({ objectIds: [key], color: columnColor.value[key] })
        }
        instance.selection.setUserObjectColors(groups)
        // instance.selection.setUserObjectColors([{ objectIds, color: value }])
        instanceState.zoom(objectIds)
    }
}
// 分组着色
const groupColorChange = (value: string, single: any) => {
    if (value) {
        const { children, id } = single
        const objectIds = children.map((item: any) => {
            return item.id
        })

        // columnColor.value[id] = value
        const groups = []
        for (const key in objectIds) {
            const ids = objectIds[key]
            // 设置所有子元素颜色
            columnColor.value[ids] = value
        }
        // 设置已保存的颜色
        for (const key in columnColor.value) {
            groups.push({ objectIds: [key], color: columnColor.value[key] })
        }
        instance.selection.setUserObjectColors(groups)
    }
}

// 手动全选
const handleSelectionChange = (val: any, row: any) => {
    rightButtonIds.value = val.map((item: any) => {
        return item.id
    })
}

// 计算宽度
const calcWidth = (str: any) => {
    let flexWidth = 0
    for (const char of str) {
        if ((char >= 'A' && char <= 'Z') || (char >= 'a' && char <= 'z')) {
            // 如果是英文字符，为字符分配8个单位宽度
            flexWidth += 12
        } else if (char >= '\u4e00' && char <= '\u9fa5') {
            // 如果是中文字符，为字符分配20个单位宽度
            flexWidth += 22
        } else {
            // 其他种类字符，为字符分配5个单位宽度
            flexWidth += 5
        }
    }
    if (flexWidth < 80) {
        // 设置最小宽度
        flexWidth = 80
    }
    if (flexWidth > 400) {
        // 设置最大宽度
        flexWidth = 400
    }
    return flexWidth
}

const columns = computed(() => {
    return tableData.filterHeader.map((item: any, index: number) => {
        // 每次Header改变时都重新计算form
        form.value[item.value] = {
            sortType: '',
            keyword: '',
            inputType: '1',
            typeList: []
        }
        groupList.value[item.value] = []
        isIndeterminate.value[item.value] = false
        checkAll.value[item.value] = false
        // form.value[`${item.value}-${index}`] = {
        //   sortType: '',
        //   keyword: '',
        //   inputType:''
        // }
        return {
            title: item.name,
            key: item.value,
            dataKey: item.value,
            width: calcWidth(item.name)
        }
    })
})
// const data = computed(() => {
//   return tableData.filterHeader.length > 0 ? tableData.tableList : []
// })

//指定key值,数据更新之后保留之前选中的数据
const getRowKeys = (row: any) => {
    return row.id
}

const onSort = (dataKey: string, existsList: any) => {
    return existsList
        .slice()
        .sort(function (a: { [x: string]: any }, b: { [x: string]: any }) {
            const A = a[dataKey]
            const B = b[dataKey]
            /// 检查是否为空值
            if (A === '' || B === '') {
                return A === '' ? 1 : -1
            }

            // 检查是否为 undefined
            if (A === undefined || B === undefined) {
                return A === undefined ? 1 : -1
            }

            // 检查是否为 null
            if (A === null || B === null) {
                return AbortController === null ? 1 : -1
            }

            // 检查是否为数字
            const aIsNumeric = !isNaN(parseFloat(A)) && isFinite(A)
            const bIsNumeric = !isNaN(parseFloat(B)) && isFinite(B)
            if (aIsNumeric && bIsNumeric) {
                return parseFloat(A) - parseFloat(B)
            }

            // 默认情况下，按照字典顺序排序
            return A.localeCompare(B)
        })
}

const isNonEmptyString = (str: string) => {
    return str && str.trim().length > 0
}

// 重置
const reset = (item: any) => {
    data.value = tableData.tableList
    sortClose(item.dataKey)
}

// 过滤弹窗提交
const onSubmit = async (formEl: FormInstance | undefined, dataKey: string) => {
    // if (!formEl) return
    // 点击提交时 过滤
    const { sortType, keyword, inputType, typeList } = form.value[dataKey]
    const isKeyword = isNonEmptyString(keyword)
    if (!sortType && !isKeyword) {
        ElMessage({
            message: '请至少选择一种条件筛选',
            type: 'warning'
        })
        return
    }

    let existsList = tableData.tableList
    // 选择器筛选
    if (isKeyword && inputType && typeList.length > 0) {
        existsList = existsList.slice().filter((item: any) => {
            const str = item[dataKey]
            if (typeList.includes('空白')) {
                return str ? typeList.includes(str) : true
            } else {
                return str ? typeList.includes(str) : false
            }
        })
    }

    // 当没有选择排序方式时直接返回
    if (!sortType) {
        data.value = existsList
        sortClose(dataKey)
        return
    }
    // 升序/降序
    if (sortType === '1') {
        data.value = onSort(dataKey, existsList)
    } else {
        data.value = onSort(dataKey, existsList).reverse()
    }
    sortClose(dataKey)
}

// 关闭搜索弹窗
const sortClose = (dataKey: string) => {
    visible.value[dataKey] = false
}

// 选择类型 和输入框值改变时回调
const setSelector = (dataKey: string) => {
    const { keyword, inputType } = form.value[dataKey]
    const isKeyword = isNonEmptyString(keyword)
    if (!inputType || !isKeyword) {
        groupList.value[dataKey] = []
        return
    }

    let existsList = tableData.tableList
    // 1. 包含  2. 不包含 3.等于 4. 不等于
    if (isKeyword) {
        const keywordString = keyword.trim()
        switch (inputType) {
            case '1':
                existsList = existsList.slice().filter((item: any) => {
                    const str = item[dataKey]
                    return str ? str.includes(keywordString) : false
                })
                break
            case '2':
                existsList = existsList.slice().filter((item: any) => {
                    const str = item[dataKey]
                    return str ? !str.includes(keywordString) : true
                })
                break
            case '3':
                existsList = existsList.slice().filter((item: any) => {
                    const str = item[dataKey]
                    return str ? str === keywordString : false
                })
                break
            case '4':
                existsList = existsList.slice().filter((item: any) => {
                    const str = item[dataKey]
                    return str ? str !== keywordString : true
                })
                break
        }
        let arr = existsList.map((item: any) => {
            return item[dataKey]
        })
        arr = arr.length > 0 ? [...arr, '空白'] : []
        arr = arr.filter((item: any) => item)
        groupList.value[dataKey] = Array.from(new Set(arr))
    }
}

const handleCheckAllChange = (val: any, key: string) => {
    // console.log(val, '全选value')
    form.value[key].typeList = val ? groupList.value[key] : []
    isIndeterminate.value[key] = false
}

const changeChecked = (value: any, key: string) => {
    // console.log(value, '勾选value')
    const checkedCount = value.length
    checkAll.value[key] = checkedCount === groupList.value[key].length
    isIndeterminate.value[key] =
        checkedCount > 0 && checkedCount < groupList.value[key].length
}

const startResize = (event: MouseEvent) => {
    startY.value = event.pageY
    startHeight.value = tableHeight.value
    document.documentElement.addEventListener('mousemove', doResize)
    document.documentElement.addEventListener('mouseup', stopResize)
}
const doResize = (event: MouseEvent) => {
    window ? window.getSelection()?.removeAllRanges() : document.selection?.empty()
    const heigh = startHeight.value - event.pageY + startY.value
    const availHeight = document.body.offsetHeight - 300
    tableHeight.value = heigh < 170 ? 170 : heigh > availHeight ? availHeight : heigh
}
const stopResize = () => {
    document.documentElement.removeEventListener('mousemove', doResize)
    document.documentElement.removeEventListener('mouseup', stopResize)
}
</script>

<style scoped>
@import '~~/assets/css/public.css';

/* .solidX {
  border-right: 1px solid #999;
  margin-right: 20px;
} */

img {
    mix-blend-mode: screen;
    background-color: #ff00ff;
}

.dialog-footer button:first-child {
    margin-right: 10px;
}

.resizer {
    width: 100%;
    /* Width of the resizer */
    height: 7px;

    /* background-color: darkgray; */
    cursor: row-resize;
    /* Cursor changes to indicate resizing */
    order: 1;
    /* Place the resizer on the left side */
    z-index: 999;
    position: relative;
}
</style>
