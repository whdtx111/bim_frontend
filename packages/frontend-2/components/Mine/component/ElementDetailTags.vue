<template>
  <div class="tags">
    <ElTag
      v-for="item in tags.slice(0, 2) as any"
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
          {{ `+${tags.slice(2).length}` }}
        </ElTag>
      </template>
      <ElTag
        v-for="item in tags.slice(2) as any"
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
</template>

<script lang="ts" setup>
const props: any = defineProps({
  tags: {
    type: Array,
    default: () => []
  }
})
</script>

<style scoped lang="scss">
.tags {
  display: flex;
  gap: 12px;
}
</style>
