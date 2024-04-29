<template>
  <ElPageHeader title="返回" @back="goBack" />
  <div class="uploadfile-wrapper">
    <ElUpload
      v-if="!isSetting"
      v-loading="loading"
      class="upload-demo"
      drag
      :accept="acceptFormat"
      action="#"
      :auto-upload="false"
      :on-change="onChangeFile"
      element-loading-text="正在上传,请稍侯..."
    >
      <ElIcon class="el-icon--upload" color="#0000ff">
        <UploadFilled />
      </ElIcon>
      <div class="el-upload__text">
        拖放文件 或
        <em>点击上传</em>
      </div>
      <template #tip>
        <div class="el-upload__tip">支持 AutoCAD 的 dwg 和 dxf 文件类型</div>
        <div class="el-upload__tip">{{ supportImageFormat }}</div>
      </template>
    </ElUpload>
    <div v-else>
      <ElForm
        ref="ruleFormRef"
        v-loading="opening"
        label-width="130px"
        :model="form"
        :rules="rules"
        element-loading-text="正在打开图形, 第一次打开时可能需要几十秒至几分钟不等，请稍侯..."
      >
        <ElFormItem label="图名称" prop="mapId">
          <ElInput v-model="form.mapId" :readonly="!!isUpdateMap"></ElInput>
        </ElFormItem>

        <ElFormItem>
          <ElTag class="ml-2">
            以
            <em>ns_</em>
            开头的图名称在图形列表中不会显示。 以
            <em>temp_30_</em>
            开头的图名称是临时图形,过期将自动删除。30是过期时间(分钟),可自定义
          </ElTag>
        </ElFormItem>

        <ElFormItem v-if="!isUpdateMap" label="打开图需要密码">
          <ElSwitch
            v-model="isPasswordProtection"
            inline-prompt
            active-text="是"
            inactive-text="否"
          />
        </ElFormItem>

        <ElFormItem
          v-if="isPasswordProtection && !isUpdateMap"
          label="密码"
          prop="password"
        >
          <ElInput
            v-model="form.password"
            type="password"
            placeholder="Please input password"
            show-password
          ></ElInput>
        </ElFormItem>

        <ElFormItem
          v-if="isPasswordProtection && !isUpdateMap"
          label="密码确认"
          prop="password2"
        >
          <ElInput
            v-model="form.password2"
            type="password"
            placeholder="Please input password"
            show-password
          ></ElInput>
        </ElFormItem>

        <ElFormItem v-if="maptype == ''" label="打开方式">
          <ElRadioGroup v-model="form.openway">
            <ElRadioButton label="直接打开图形"></ElRadioButton>
            <ElRadioButton label="存储后渲染栅格"></ElRadioButton>
            <ElRadioButton label="存储后渲染矢量"></ElRadioButton>
          </ElRadioGroup>
        </ElFormItem>

        <ElFormItem v-if="maptype == ''" label="更多设置">
          <ElSwitch
            v-model="form.isMoreSetting"
            inline-prompt
            active-text="是"
            inactive-text="否"
          />
        </ElFormItem>

        <ElFormItem
          v-if="form.isMoreSetting && maptype == ''"
          label="不使用缺省字体文件"
        >
          <ElSwitch
            v-model="form.notUseDefaultTtfFont"
            inline-prompt
            active-text="是"
            inactive-text="否"
          />
        </ElFormItem>
        <ElFormItem v-if="form.isMoreSetting && maptype == ''" label="不使用缺省型文件">
          <ElSwitch
            v-model="form.notUseDefaultShxFont"
            inline-prompt
            active-text="是"
            inactive-text="否"
          />
        </ElFormItem>
        <ElFormItem v-if="form.isMoreSetting && maptype == ''" label="不自动替换线型">
          <ElSwitch
            v-model="form.notReplaceLineType"
            inline-prompt
            active-text="是"
            inactive-text="否"
          />
        </ElFormItem>
        <ElFormItem v-if="form.isMoreSetting && maptype == ''" label="字体替换规则">
          <ElInput v-model="form.fontReplaceRule"></ElInput>
        </ElFormItem>

        <ElFormItem v-if="maptype == 'image'" label="图像左上角坐标X" prop="imageLeft">
          <ElInput
            v-model="form.imageLeft"
            placeholder="图像左上角坐标X, 缺省0"
          ></ElInput>
        </ElFormItem>

        <ElFormItem v-if="maptype == 'image'" label="图像左上角坐标Y" prop="imageTop">
          <ElInput
            v-model="form.imageTop"
            placeholder="图像左上角坐标Y, 缺省0"
          ></ElInput>
        </ElFormItem>

        <ElFormItem v-if="maptype == 'image'" label="图像分辨率" prop="imageResolution">
          <ElInput
            v-model="form.imageResolution"
            placeholder="一个像素表示多少地理长度。地理长度/像素宽。缺省1"
          ></ElInput>
        </ElFormItem>

        <ElFormItem v-if="maptype == '' && !form.isMoreSetting">
          <ElTag class="ml-2">
            如果选择存储后渲染栅格或矢量,第一次打开时由于需要保存几何数据,需耐心等待一段时间。下次打开时会很快打开图形。
          </ElTag>
        </ElFormItem>

        <ElFormItem v-if="maptype == '' && !form.isMoreSetting">
          <ElTag class="ml-2">
            如果直接打开图形,不保存几何数据,将不支持一些高级查询功能(除非下次再以存储后渲染栅格或矢量方式形式打开图形)。
          </ElTag>
        </ElFormItem>

        <ElFormItem v-if="maptype == 'image'">
          <ElTag class="ml-2">图像类型</ElTag>
        </ElFormItem>

        <ElFormItem>
          <ElTag class="ml-2" type="warning">
            请不要上传需要保密的图形文件,请及时删除自己的上传的图形！
          </ElTag>
        </ElFormItem>
        <ElFormItem>
          <ElButton type="primary" @click="submitForm(ruleFormRef)">确定</ElButton>
          <ElButton @click="cancelForm(ruleFormRef)">取消</ElButton>
        </ElFormItem>
      </ElForm>
    </div>
  </div>
</template>

<script setup lang="ts">
import { UploadFilled } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import { useRoute } from 'vue-router'
import vjmap, { IOpenMapParam } from 'vjmap'
import { useAppStore } from '#vjmap/store/app'
import { reactive, ref, onMounted } from 'vue'
import { showError } from '#vjmap/utils/ui'
import { ElMessageBox } from 'element-plus'

const ruleFormRef = ref()
const loading = ref(false)
const opening = ref(false)
const isSetting = ref(false)
const isPasswordProtection = ref(false)
const supportImageFormat = ref('')
const acceptFormat = ref('.dwg,.dxf')

const app = useAppStore()
const router = useRouter()
const route = useRoute()
const form = reactive({
  mapId: '',
  password: '',
  password2: '',
  openway: '存储后渲染栅格',
  isMoreSetting: false,
  notUseDefaultTtfFont: false,
  notUseDefaultShxFont: false,
  notReplaceLineType: false,
  fontReplaceRule: '',
  imageLeft: '',
  imageTop: '',
  imageResolution: ''
})

const validateName = (rule: any, value: any, callback: any) => {
  const reg = /[0-9A-Za-z_]{2,40}$/
  if (value.length > 40 || !reg.test(value)) {
    callback(new Error('只能包含字母数字和下划线_，长度2-40'))
  } else {
    callback()
  }
}

const validatePwd = (rule: any, value: any, callback: any) => {
  if (value.length >= 16 || value.length < 6) {
    callback(new Error('密码长度为6-15'))
  } else {
    callback()
  }
}

const rules = reactive({
  mapId: [
    {
      required: true,
      message: '请输入图名称',
      trigger: 'blur'
    },
    { validator: validateName, trigger: 'blur' }
  ],
  password: [
    {
      required: true,
      message: '请输入图名称',
      trigger: 'blur'
    },
    { validator: validatePwd, trigger: 'blur' }
  ],
  password2: [
    {
      required: true,
      message: '请输入图名称',
      trigger: 'blur'
    },
    { validator: validatePwd, trigger: 'blur' }
  ]
})

const fileid = ref('') // 文件ID
const uploadname = ref('') // 上传的文件名
const updateMapId = ref('') // 更新的图名称
const isUpdateMap = ref(false) // 是否为更新地图
const maptype = ref('') // 地图类型，空为cad类型,image为图像类型
let mapfrom: string | undefined // 地图来源
let mapdependencies: string | undefined // 地图依赖
let subfrom: string | undefined // 地图来源参数(这是子项的设置，与mapfrom不同的是，这个没有转化为基础图形，有可能还有依赖关系）.如与mapfrom一样的话，则为空
let subdependencies: string | undefined // 地图依赖项(这是子项的设置，与mapdependencies不同的是，这个没有转化为基础图形，有可能还有依赖关系）.如与mapdependencies一样的话，则为空

const svc = new vjmap.Service(app.serviceUrl, app.accessToken)
// 切换至指定工作区
svc.switchWorkspace(app.curWorkspace)
if (app.accessKey) {
  app.accessKey.split(';').map((key: string) => svc.addAccessKey(key))
}
const goBack = () => {
  router.push('/')
}

onMounted(async () => {
  if (route.query?.mapid) {
    updateMapId.value = route.query.mapid as string
    isUpdateMap.value = true
  }
  if (route.query?.isNewMapId && route.query.isNewMapId == 'true') {
    // 如果路由中传了isNewMapId=true，表示是新建，非更新地图
    isUpdateMap.value = false // 是新建，非更新地图
  }
  if (route.query?.fileid) {
    fileid.value = route.query.fileid as string
    uploadname.value = route.query.fileid as string
    if (route.query?.mapid) {
      form.mapId = route.query?.mapid as string
    }
    if (route.query?.mapfrom) {
      mapfrom = decodeURIComponent(route.query?.mapfrom as string)
    }
    if (route.query?.mapdependencies) {
      mapdependencies = decodeURIComponent(route.query?.mapdependencies as string)
    }
    if (route.query?.subfrom) {
      subfrom = decodeURIComponent(route.query?.subfrom as string)
    }
    if (route.query?.subdependencies) {
      subdependencies = decodeURIComponent(route.query?.subdependencies as string)
    }
    isSetting.value = true // 直接进入设置界面
  }
  const formats = await svc.cmdGetSupportFormat()
  acceptFormat.value = ''
  if (formats.cad) {
    acceptFormat.value = formats.cad
      .split(';')
      .map((f: string) => '.' + f)
      .join(',')
  }
  if (formats.image) {
    supportImageFormat.value = '图像类型:' + formats.image
    acceptFormat.value +=
      ',' +
      formats.image
        .split(';')
        .map((f: string) => '.' + f)
        .join(',')
  }
})

const onChangeFile = async (file: any) => {
  if (!file) return
  loading.value = true // 准备上传
  try {
    const res = await svc.uploadMap(file.raw)
    if (res.error) {
      showError('上传图形失败!', res.error)
      loading.value = false
      return
    }
    loading.value = false // 上传成功
    isSetting.value = true
    if (isUpdateMap.value) {
      form.mapId = updateMapId.value
    } else {
      form.mapId = res.mapid
    }

    fileid.value = res.fileid
    uploadname.value = res.uploadname
    if (res.maptype == 'cad') res.maptype = ''
    maptype.value = res.maptype ?? ''
  } catch (error) {
    loading.value = false // 上传失败
    showError('上传图形失败!', error)
  }
}

const submitForm = (formEl: any) => {
  if (!formEl) return
  formEl.validate((valid: boolean) => {
    if (valid && isPasswordProtection.value && form.password != form.password2) {
      showError('两次密码输入不一致!')
      return false
    }
    if (valid) {
      openUpdateMap()
    } else {
      showError('上传图形失败!')
      return false
    }
  })
}

const openUpdateMap = async () => {
  opening.value = true
  try {
    const mapopenway =
      form.openway === '直接打开图形'
        ? vjmap.MapOpenWay.Memory
        : vjmap.MapOpenWay.GeomRender
    const res: IOpenMapParam = {
      mapid: form.mapId,
      fileid: fileid.value,
      uploadname: uploadname.value,
      style: vjmap.openMapDarkStyle(), // div为深色背景颜色时，这里也传深色背景样式
      mapopenway,
      mapfrom,
      mapdependencies,
      subfrom,
      subdependencies,
      imageLeft: form.imageLeft ? +form.imageLeft : undefined,
      imageTop: form.imageTop ? +form.imageTop : undefined,
      imageResolution: form.imageResolution ? +form.imageResolution : undefined,
      /** 不使用缺省的字体文件，将使用缺省的型文件来代替字体文件.. */
      notUseDefaultTtfFont: form.notUseDefaultTtfFont === true ? true : undefined,
      /** 不使用缺省的型文字文件，将使用缺省的字体来代替型文件. */
      notUseDefaultShxFont: form.notUseDefaultShxFont === true ? true : undefined,
      /** 不自动替换线型. */
      notReplaceLineType: form.notReplaceLineType === true ? true : undefined,
      /* 字符替换规则. openMap返回的字段findFonts为系统查找的字体替换规则。如需修改默认的话，请传入替换的字体规则，如fontReplaceRule: {"tssdeng.shx_1": "_default_.ttc"} */
      // @ts-ignore
      fontReplaceRule: form.fontReplaceRule,
      // 如果有密码保护的图，要求输入密码回调，如果不传回调函数的话，将用系统的prompt提示输入
      cbInputPassword: (param: {
        mapid: string
        isPasswordError: boolean
        tryPasswordCount: number
        result: any
      }): Promise<string> => {
        return new Promise((resolve) => {
          if (param.tryPasswordCount > 3) {
            resolve('') // 如果密码重试次数超过三次
          } else {
            ElMessageBox.prompt(
              '请输入密码或AccessKey',
              `打开图 ${param.mapid} 需要密码`,
              {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                inputType: 'password'
              }
            )
              .then(({ value }) => {
                resolve(value)
              })
              .catch(() => {
                resolve('')
              })
          }
        })
      }
    }
    console.log(form, res)
    let data
    if (isUpdateMap.value) {
      // 如果传了图名称，是更新图形
      data = await svc.updateMap(res)
    } else {
      // 新建图形
      if (isPasswordProtection.value && form.password.length >= 6) {
        // 如果有密码
        res.secretKey = svc.pwdToSecretKey(form.password) // 把密码明码转成秘钥
      }
      data = await svc.openMap(res)
    }
    opening.value = false
    if (data.error) {
      showError('打开图形失败!', data.error)
    } else {
      app.addMyMapId(form.mapId) // 保存我上存的图形ID
      const isVector = form.openway === '存储后渲染矢量' ? 'true' : 'false'
      goMap(form.mapId, mapopenway, isVector)
    }
  } catch (error) {
    opening.value = false
    showError('打开图形错误!', error)
  }
}

const goMap = (mapid: string, mapopenway: string, vector: string) => {
  router.push({
    path: '/map/' + mapid,
    query: {
      mapopenway,
      vector
    }
  })
}

const cancelForm = (formEl: any) => {
  if (!formEl) return
  formEl.resetFields()
  isSetting.value = false
}
</script>

<style scoped>
.uploadfile-wrapper {
  height: 800px;
  display: flex;
  justify-content: center;
  align-items: top;
  padding: 10px;
}

:deep .el-upload-dragger {
  border: 1px dashed #2b47e7 !important;
}
</style>
