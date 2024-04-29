<template>
    <el-form ref="formRef" label-width="100px">
        <el-table
            ref="singleTableRef"
            :data="layouts"
            highlight-current-row
            style="width: 100%"
            height="220px"
            @current-change="handleCurrentChange"
        >
            <el-table-column type="index" width="50" />
            <el-table-column property="layout" label="Layout布局名称" width="180" />
        </el-table>

         <el-form-item>
            <el-button type="success" @click="exportLayout">导出为新的图形</el-button>
            <el-button type="primary" @click="confirm">确定</el-button>
            <el-button  @click="close">取消</el-button>
        </el-form-item>
    </el-form>

    
</template>


<script setup lang="ts">
import { toRaw, ref } from 'vue'
import { ElTable } from 'element-plus'

const currentRow = ref()
const singleTableRef = ref<InstanceType<typeof ElTable>>()
    
const handleCurrentChange = (val: any | undefined) => {
  currentRow.value = val
}
const props = defineProps({
    dialogify: {
        type: Object,
        required: false,
        default: {
            width: '450px',
            title: '图纸布局查看'
        }
    },
    layouts: {
        type: Array,
        required: true,
        default: [],
    }
})

const emit = defineEmits(['confirm', 'cancel'])


const close = () => {
    emit('cancel', null)
}


const exportLayout = () => {
    let layoutIndex = props.layouts.findIndex((o: any) => o.layout == currentRow.value.layout)
    emit('confirm', {
        isExportLayout: true,
        layoutIndex
    })
}


const confirm = () => {
    let layoutIndex = props.layouts.findIndex((o: any) => o.layout == currentRow.value.layout)
    emit('confirm', layoutIndex)
}

</script>

