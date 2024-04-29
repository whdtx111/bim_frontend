<template>
    <el-form ref="formRef" :model="form" label-width="200px">
        <el-form-item label="请输入文本内容">
            <el-input v-model="form.text"></el-input>
        </el-form-item>
       
       <el-form-item label="鼠标拉线自定义文本高度大小">
            <el-switch
                v-model="form.isInputSize"
            />
        </el-form-item>
        

        <el-form-item label="鼠标拉线自定义文本旋转角度">
            <el-switch
                v-model="form.isInputAngle"
            />
        </el-form-item>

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
            title: '输入文本设置'
        }
    }
})

const emit = defineEmits(['confirm', 'cancel'])

const form = reactive({
    text: '',
    isInputSize: true,
    isInputAngle: true
})

const close = () => {
    emit('cancel', null)
}

const confirm = () => {
    emit('confirm', toRaw(form) )
}

</script>

