<template>
    <el-form ref="formRef" :model="form" label-width="200px">
        <el-form-item label="要模拟的数据范围区域">
            <el-input v-model="form.bounds"></el-input>
        </el-form-item>
       
       <el-form-item label="模拟点的数目">
            <el-input v-model="form.pointCount"></el-input>
        </el-form-item>

        <el-form-item label="最多模拟线的数目">
            <el-input v-model="form.maxLineCount"></el-input>
        </el-form-item>

        <el-form-item label="每条线最多的点的数目">
            <el-input v-model="form.maxPointCount"></el-input>
        </el-form-item>

        <el-form-item label="最多模拟多边形的数目">
            <el-input v-model="form.maxPolygonCount"></el-input>
        </el-form-item>

        <el-form-item label="每个多边形上最多的点的数目">
            <el-input v-model="form.maxPolygonPointCount"></el-input>
        </el-form-item>

        <el-switch
            v-model="form.jsonFormat"
            active-text="GeoJSon格式"
            inactive-text="数组格式"
        />

        <el-form-item>
            <el-button type="primary" @click="confirm">确定</el-button>
            <el-button  @click="close">取消</el-button>
        </el-form-item>
    </el-form>
</template>


<script setup lang="ts">
import { reactive, toRaw } from 'vue'

const props = defineProps({
    dialogify: {
        type: Object,
        required: false,
        default: {
            width: '400px',
            title: '随机数据'
        }
    },
    bounds: {
        type: String,
        required: false,
        default: '',
    }
})

const emit = defineEmits(['confirm', 'cancel'])

const form = reactive({
    bounds: props.bounds,
    pointCount: '30',
    maxLineCount: '20',
    maxPointCount: '5',
    maxPolygonCount: '20',
    maxPolygonPointCount: '5',
    jsonFormat: true
})

const close = () => {
    emit('cancel', null)
}

const confirm = () => {
    emit('confirm', toRaw(form) )
}

</script>

