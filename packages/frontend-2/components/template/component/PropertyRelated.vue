<template>
  <article class="table w-full px-3">
    <section class="h-[420px] w-full">
      <ElAutoResizer>
        <template #default="{ height, width }">
          <ClientOnly>
            <ElTableV2
              :columns="table.columns"
              :data="table.data"
              :width="width"
              :height="height"
              :estimated-row-height="40"
            />
          </ClientOnly>
        </template>
      </ElAutoResizer>
    </section>
  </article>
</template>

<script lang="tsx" setup>
import { ElIcon } from 'element-plus'
import { Remove } from '@element-plus/icons-vue'

const props: any = defineProps({
  data: {
    type: Object,
    default: () => {
      return {
        propertyRelated: []
      }
    }
  }
})

const table: any = ref({
  columns: [
    {
      key: 'operate',
      width: 40,
      dataKey: 'operate',
      cellRenderer: ({ rowIndex, rowData }: any) => {
        const style = {
          color: 'rgba(245, 63, 63, 1)'
        }
        const handleIconClick = () => {
          let { propertyRelated, propertySelect } = props.data as any
          propertyRelated.splice(rowIndex, 1)
          let removeIndex: any = propertySelect.findIndex((item: any) => item.id === rowData.id)
          debugger;
          let row = propertySelect?.[removeIndex]
          row.isRelated = false

          console.log('props.data', props.data)
          console.log('table.data', table.value.data)
        }
        return (
          <div onClick={handleIconClick}>
            <ElIcon class="cursor-pointer !text-lg mt-2" style={style}><Remove /></ElIcon>
          </div>
        )
      }
    },
    {
      title: '属性名称', dataKey:
        'propertyName', key: 'propertyName', width: 160
    },
    { title: '单位', dataKey: 'unit', key: 'unit' }
  ],
  data: []
})

watch(()=>props?.data?.propertyRelated,data => {
  table.value = {
    ...unref(table),
    data
  }
})
</script>

<style scoped lang="scss">

</style>
