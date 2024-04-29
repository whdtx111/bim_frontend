<template>
    <el-form ref="formRef" :model="form" label-width="200px">
        <el-form-item label="X方向平移距离">
            <el-input v-model="form.dx"></el-input>
        </el-form-item>
       
        <el-form-item label="Y方向平移距离">
            <el-input v-model="form.dy"></el-input>
        </el-form-item>

        <el-form-item label="缩放倍数">
            <el-input v-model="form.scale"></el-input>
        </el-form-item>

        <el-form-item label="旋转角度(逆时针为正)">
            <el-input v-model="form.angle"></el-input>
        </el-form-item>

        <el-form-item label="缩放旋转基点(默认为中心点)">
            <el-input v-model="form.base"></el-input>
        </el-form-item>

        <el-form-item label="直接输入四参数格式(dx, dy, scale, rotate)">
            <el-input v-model="form.fourparam"></el-input>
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
            title: '在线图形处理'
        }
    },
    mapBounds: {
        type: String,
        required: true,
        default: '',
    },
})

const emit = defineEmits(['confirm', 'cancel'])

const form = reactive({
    dx: 0,
    dy: 0,
    scale: 1.0,
    angle: 0.0,
    base: "",
    fourparam: ""
})
let mapBounds: vjmap.GeoBounds;
onMounted(() => {
    mapBounds = vjmap.GeoBounds.fromString(props.mapBounds);
    form.base = mapBounds.center().toString();
})
const close = () => {
    emit('cancel', null)
}

const confirm = () => {
    let param;
    if (form.fourparam != "") {
        let items = form.fourparam.split(",")
        if (items.length == 4) {
            param = items.map(item => +item.trim())
        }
    }
    if (!param) {
        // 不是直接输入的四参数
        let points = mapBounds.toPointArray().map(p => vjmap.geoPoint(p));
        let newPoints = points.map(pt => {
            let point = pt.clone();
            let basePt = vjmap.GeoPoint.fromString(form.base);
            return point.transform(basePt, vjmap.geoPoint([basePt.x + (+form.dx), basePt.y + (+form.dy)]), +form.scale, +form.angle);
        })
        let fourparam = vjmap.coordTransfromGetFourParamter(points, newPoints, false);
        param = [fourparam.dx, fourparam.dy, fourparam.scale, fourparam.rotate];
    }
   
    emit('confirm', {param} )
}

</script>

