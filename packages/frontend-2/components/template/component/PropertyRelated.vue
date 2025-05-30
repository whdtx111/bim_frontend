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

let emits = defineEmits(['update:data'])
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
          color: rowData.extra ? 'rgba(208, 213, 221, 1)' : 'rgba(245, 63, 63, 1)',
          cursor: rowData.extra ? 'not-allowed' : 'pointer'
        }
        const handleIconClick = () => {
          if (rowData.extra) {
            return false
          }
          let { propertyRelated, propertySelect, active } = props.data as any
          propertyRelated.splice(rowIndex, 1)
          console.log('propertyRelated', propertyRelated)

          const findRow = () => {
            if (active === 'userProperty') {
              let removeIndex: any = propertySelect.findIndex(
                (item: any) => item.id === rowData.id
              )
              return propertySelect?.[removeIndex]
            }
            if (active === 'modelProperty') {
              let removeIndex: any = propertySelect.findIndex(
                (item: any) =>
                  item.pkey === rowData.pkey && item.category === rowData.category
              )
              return propertySelect?.[removeIndex]
            }
          }

          let row = findRow()
          row.isRelated = false
        }
        return (
          <div onClick={handleIconClick}>
            <ElIcon class="cursor-pointer !text-lg mt-2" style={style}>
              <Remove />
            </ElIcon>
          </div>
        )
      }
    },
    {
      title: '属性名称',
      dataKey: 'name',
      key: 'name',
      width: 180
    },
    { title: '单位', dataKey: 'units', key: 'units' }
  ],
  data: []
})

watch(
  () => props?.data?.propertyRelated,
  (data) => {
    console.log('props?.data?.propertyRelated', props?.data?.propertyRelated)
    table.value = {
      ...unref(table),
      data
    }
  },
  { deep: true }
)
</script>

<style scoped lang="scss"></style>
