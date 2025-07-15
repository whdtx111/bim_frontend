<template>
  <CommonTableVxeTable>
    <ElAutoResizer>
      <template #default="{ width, height }">
        <VxeTable
          :ref="setTableRef"
          v-loading="bomTable.loading"
          class="!w-full !h-full vxe-scrollbar"
          :data="bomTable.data"
          :height="height || '100%'"
          :width="width"
          v-bind="$attrs"
        >
          <template v-for="item in bomTable.columns">
            <VxeColgroup v-if="item.children" :title="item.title" header-align="center">
              <VxeColumn
                v-for="group in item.children"
                :key="group.field"
                :title="group.title"
                :field="group.field"
                :edit-render="{ autofocus: true }"
              >
                <template #edit="{ row }">
                  <ElInput v-model="row[group.field]" clearable />
                </template>
              </VxeColumn>
            </VxeColgroup>
            <VxeColumn
              v-else
              :row-group-node="rowGroupNode === item.field"
              :key="item.field"
              :title="item.title"
              :field="item.field"
              :edit-render="{ autofocus: true }"
            >
              <template #edit="{ row }">
                <ElInput v-model="row[item.field]" clearable />
              </template>
            </VxeColumn>
          </template>
          <template #empty>
            <EmptyBom />
          </template>
        </VxeTable>
      </template>
    </ElAutoResizer>
  </CommonTableVxeTable>
</template>

<script lang="ts" setup>
import { isEmpty } from 'lodash-es'
import EmptyBom from '../EmptyBom.vue'
import { useDataTemplateMixStore } from '~/store/dataTemplateMix'

defineProps({
  rowGroupNode: {
    type: String
  }
})
const dataTemplateMixStore = useDataTemplateMixStore()

const { bomTable } = storeToRefs(dataTemplateMixStore)

const setTableRef = (el) => {
  bomTable.value.ref = el
}
</script>

<style scoped lang="scss"></style>
