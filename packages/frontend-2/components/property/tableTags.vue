<template>
  <template v-for="item in validTags" v-if="!overLength">
    <span style="padding-right: 8px" v-if="!!item">
      <PropertyTag
        :name="item"
        :color="props.properties.find((p) => p.tag === item)?.tagColor"
      ></PropertyTag>
    </span>
  </template>
  <template v-else>
    <template v-for="item in validTags.slice(0, props.length)">
      <span style="padding-right: 8px" v-if="!!item">
        <PropertyTag
          :name="item"
          :color="props.properties.find((p) => p.tag === item)?.tagColor"
        ></PropertyTag>
      </span>
    </template>
    <ElTooltip effect="light">
      <template #content>
        <template v-for="item in validTags.slice(props.length, validTags.length)">
          <span style="padding-right: 8px" v-if="!!item">
            <PropertyTag
              :name="item"
              :color="props.properties.find((p) => p.tag === item)?.tagColor"
            ></PropertyTag>
          </span>
        </template>
      </template>
      <ElTag type="info">{{ `+${validTags.length - props.length}` }}</ElTag>
    </ElTooltip>
  </template>
</template>

<script lang="ts" setup>
const props = defineProps<{
  tags: Array<any>
  properties: Array<any>
  length: number
}>()

const validTags = computed(() => {
  const tags = props.tags.filter((item) => {
    return (item || '').length > 0
  })
  return tags
})

const overLength = computed(() => {
  return validTags.value.length > props.length
})
</script>
<style scoped lang="scss"></style>
