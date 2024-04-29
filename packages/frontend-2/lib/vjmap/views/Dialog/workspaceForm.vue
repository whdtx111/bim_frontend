<template>
    <el-form ref="formRef" :model="form" label-width="200px">
        <el-form-item label="工作区名称">
            <el-input v-model="form.name"></el-input>
        </el-form-item>
        <el-form-item label="工作区别名(可为空)"  v-if="isModify || isCreate">
            <el-input v-model="form.alias"></el-input>
        </el-form-item>
        <el-form-item label="工作区路径(可为空)" v-if="isCreate">
            <el-input v-model="form.workDir"></el-input>
        </el-form-item>
        <el-form-item label="是否公开" v-if="isModify || isCreate">
            <el-switch v-model="form.isPublic"></el-switch>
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
            title: '工作区'
        }
    },
    isModify: {
        type: Boolean,
        required: false,
        default: false
    },
    isCreate: {
        type: Boolean,
        required: false,
        default: false
    },
    isDelete: {
        type: Boolean,
        required: false,
        default: false
    },
    name: {
        type: String,
        required: false,
        default: ''
    },
    alias: {
        type: String,
        required: false,
        default: ''
    },
    workDir: {
        type: String,
        required: false,
        default: ''
    },
    isPublic: {
        type: Boolean,
        required: false,
        default: true
    }
})

const emit = defineEmits(['confirm', 'cancel'])

const form = reactive({
    name: props.name,
    alias: props.alias,
    workDir: props.workDir,
    isPublic: props.isPublic
})

const close = () => {
    emit('cancel', null)
}

const confirm = () => {
    emit('confirm', toRaw(form) )
}

</script>

