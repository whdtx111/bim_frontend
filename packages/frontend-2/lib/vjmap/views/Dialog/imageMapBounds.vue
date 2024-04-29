<template>
    <el-form ref="formRef" :model="form" label-width="200px">
        <el-form-item label="图像左上角坐标X" >
                    <el-input v-model="form.imageLeft"  placeholder="图像左上角坐标X, 缺省0" ></el-input>
        </el-form-item>

        <el-form-item label="图像左上角坐标Y">
            <el-input v-model="form.imageTop"  placeholder="图像左上角坐标Y, 缺省0" ></el-input>
        </el-form-item>

        <el-form-item label="图像分辨率">
            <el-input v-model="form.imageResolution"  placeholder="一个像素表示多少地理长度。地理长度/像素宽。缺省1" ></el-input>
        </el-form-item>
        <el-form-item>
            <el-button type="primary" @click="confirm">确定</el-button>
            <el-button  @click="close">取消</el-button>
        </el-form-item>
    </el-form>
</template>


<script setup lang="ts">
import vjmap from 'vjmap';
import { onMounted, reactive, toRaw } from 'vue'

const props = defineProps({
    dialogify: {
        type: Object,
        required: false,
        default: {
            width: '400px',
            title: '设置图像地图范围'
        }
    },
    imageLeft: {
        type: Number,
        required: false,
        default: 0,
    },
    imageTop: {
        type: Number,
        required: false,
        default: 0,
    },
    imageResolution: {
        type: Number,
        required: false,
        default: 1,
    },
})

const emit = defineEmits(['confirm', 'cancel'])

const form = reactive({
    imageLeft: props.imageLeft,
    imageTop: props.imageTop,
    imageResolution: props.imageResolution,
})

const close = () => {
    emit('cancel', null)
}

const confirm = () => {
    emit('confirm', toRaw(form) )
}

</script>

