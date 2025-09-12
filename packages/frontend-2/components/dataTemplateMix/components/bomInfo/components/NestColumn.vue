<template>
  <VxeColgroup
    v-if="item.children && item.children.length"
    :key="item.title"
    :title="item.title"
    header-align="center"
  >
    <NestColumn
      v-for="child in item.children"
      :key="child.title || child.field"
      :item="child"
    />
  </VxeColgroup>

  <VxeColumn
    v-else
    :key="item.field"
    :title="item.title"
    :field="item.field"
    :edit-render="item.field === rowGroupNode ? null : { autoFocus: true }"
    :row-group-node="item.field === rowGroupNode"
    :min-width="item.field === rowGroupNode ? 160 : columnConfig.minWidth"
  >
    <template #edit="{ row }">
      <ElInput
        v-model="row[item.field]"
        clearable
        :placeholder="`请输入${item.title}`"
      />
    </template>

    <template
      v-if="item.field === rowGroupNode"
      #group-content="{ groupContent, childCount }"
    >
      <span class="cell-value">
        <span class="type-icon">
          <svg class="icon svg-icon" aria-hidden="true">
            <use :xlink:href="`#${handleMapIcon(groupContent)}`"></use>
          </svg>
        </span>
        <span>{{ groupContent }}</span>
        <span>{{ `(${childCount})` }}</span>
      </span>
    </template>

    <template #default="{ row, column }">
      <span class="cell-value">
        <span v-if="[column.title].includes('构件类型')" class="type-icon">
          <svg class="icon svg-icon" aria-hidden="true">
            <use :xlink:href="`#${handleMapIcon(row[column.field])}`"></use>
          </svg>
        </span>
        <span>{{ row[column.field] }}</span>
      </span>
    </template>
  </VxeColumn>
</template>

<script lang="ts" setup>
import { VxeUI } from 'vxe-pc-ui'

const { columnConfig } = VxeUI.getConfig().table

defineProps({
  item: {
    type: Object
  },
  rowGroupNode: {
    type: String
  }
})

const handleMapIcon = (value: any) => {
  const iconMap: any = {
    stair: 'icon-louti',
    slab: 'icon-ban',
    column: 'icon-zhu',
    wall: 'icon-qiang',
    beam: 'icon-liang',
    scupper: 'icon-guandao'
  }
  let icon = ''
  const matchIcon: any = []
  for (const iconKey in iconMap) {
    if (value?.trim().toLowerCase().includes(iconKey)) {
      matchIcon.push(iconMap[iconKey])
    }
  }
  if (matchIcon.length === 1) {
    icon = matchIcon[0]
  }
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return icon
}
</script>

<style scoped lang="scss">
.cell-value {
  display: flex;
  align-items: center;
  gap: 4px;
  .type-icon {
    font-size: 24px;
  }
}
</style>
