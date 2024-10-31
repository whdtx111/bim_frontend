<template>
  <ElDrawer class="drawer" width="480px" v-model="drawer.visible" title="构件详情">
    <section class="preview">
      <div class="preview-left">
        <ElImage src=""></ElImage>
      </div>
      <div class="preview-right">
        <div class="title">{{ previewTitle }}</div>
        <div class="tags">
          <ElTag
            v-for="item in drawer.row.tags.slice(0, 2)"
            :key="item.label"
            :type="item.type"
            effect="light"
            round
          >
            {{ item.label }}
          </ElTag>
          <ElPopover>
            <template #reference>
              <ElTag type="info" round>
                {{ `+${drawer.row.tags.slice(2).length}` }}
              </ElTag>
            </template>
            <ElTag
              v-for="item in drawer.row.tags.slice(2)"
              :key="item.label"
              :type="item.type"
              effect="light"
              round
              class="mr-2"
            >
              {{ item.label }}
            </ElTag>
          </ElPopover>
        </div>
        <div class="buttons">
          <ElButton type="primary" size="default" @click="handleViewElement">
            查看构件
          </ElButton>
          <ElButton type="primary" size="default" @click="handleViewLod">
            查看LOD/LOI
          </ElButton>
        </div>
      </div>
    </section>
    <section class="form flex flex-col mt-4 gap-3">
      <div class="flex items-center">
        <span class="w-[90px] inline-block">属性设置</span>
        <ElSelect
          v-model="drawer.row.propertySetting"
          clearable
          size="default"
          class="flex-1"
        >
          <ElOption
            v-for="{ value, label } in select.propertySetting"
            :key="value"
            :value="value"
          >
            {{ label }}
          </ElOption>
        </ElSelect>
      </div>
      <div class="flex items-center">
        <span class="w-[90px] inline-block">分类编码</span>
        <ElTag
          v-for="item in drawer.row.categoryCode"
          :key="item.id"
          effect="light"
          class="mr-2"
          size="large"
          closable
        >
          {{ item.name }}
        </ElTag>
      </div>
    </section>
    <section class="tab"></section>
  </ElDrawer>
</template>

<script lang="ts" setup>
import { ElDrawer } from 'element-plus'
const drawer: any = ref({
  visible: false,
  row: {
    tags: [
      { type: 'primary', label: '混凝土预制' },
      { type: 'success', label: '节段梁' },
      { type: 'info', label: '123' },
      { type: 'warning', label: '456' }
    ],
    propertySetting: '',
    categoryCode: [
      { id: '1', name: 'system' },
      { id: '2', name: 'b30-roofing' }
    ]
  }
})

const select: any = ref({
  propertySetting: [{ value: '1', label: '属性1' }]
})

const previewTitle = computed(() => {
  const { row } = unref(drawer)
  return `${row.type}-${row.category}`
})

const handleClose = () => {
  drawer.value = {
    ...unref(drawer),
    visible: false
  }
}

const handleOpen = (row: any) => {
  drawer.value = {
    ...unref(drawer),
    visible: true,
    row: {
      ...unref(drawer).row,
      ...row
    }
  }
}

const handleViewElement = () => {}
const handleViewLod = () => {}

defineExpose({
  handleOpen
})
</script>

<style scoped lang="scss">
.preview {
  display: flex;
  gap: 12px;
  &-left {
    width: 160px;
    height: 120px;
    border: 1px solid var(---9, rgba(234, 236, 240, 1));
    justify-content: center;
    align-items: center;
  }
  &-right {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding-top: 12px;
    .title {
      color: rgba(0, 0, 0, 1);
      font-weight: 600;
    }
    .tags {
      display: flex;
      gap: 12px;
    }
  }
}
</style>
