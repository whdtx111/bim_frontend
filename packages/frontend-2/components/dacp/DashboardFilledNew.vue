<template>
  <el-scrollbar class="max-h-[80%]">
    <div class="grid lg:grid-cols-3 md:grid-cols-2 gap-3 pr-3">
      <div v-for="project in items" :key="project.id">
        <DacpProjectDashboardCardNew :key="project.id" :project="project" />
      </div>
    </div>
  </el-scrollbar>
</template>
<script setup lang="ts">
import { graphql } from '~~/lib/common/generated/gql'
import { ProjectsDashboardFilledFragment } from '~~/lib/common/generated/gql/graphql'

const props = defineProps<{
  projects: ProjectsDashboardFilledFragment
}>()

graphql(`
  fragment ProjectsDashboardFilled on ProjectCollection {
    items {
      ...ProjectDashboardItem
    }
  }
`)

const items = computed(() => props.projects.items)
</script>
