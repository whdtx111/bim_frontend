<template>
  <div class="flex flex-row flex-wrap justify-between">
    <div v-for="project in items" :key="project.id" class="w-full lg:w-[48%] md:w-full mb-4">
      <DacpProjectDashboardCard :key="project.id" :project="project" />
    </div>
  </div>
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
<template>
  <div class="flex flex-row flex-wrap justify-between">
    <div v-for="project in items" :key="project.id" class="lg:w-[48%] md:w-full mb-4">
      <DacpProjectDashboardCard :key="project.id" :project="project" />
    </div>
  </div>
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
