<template>
  <div class="tags">
    <ElTag
      v-for="item in tags.slice(0, 2) as any"
      :key="item.label"
      type="primary"
      effect="light"
      round
    >
      {{ item }}
    </ElTag>
    <ElPopover v-if="tags.length > 2">
      <template #reference>
        <ElTag type="info" round>
          {{ `+${tags.slice(2).length}` }}
        </ElTag>
      </template>
      <ElTag
        v-for="item in tags.slice(2) as any"
        :key="item.label"
        type="primary"
        effect="light"
        round
        class="m-1"
      >
        {{ item }}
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
