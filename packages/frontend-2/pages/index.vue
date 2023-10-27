<template>
  <ProjectsDashboard />
</template>
<script setup lang="ts">
import { useActiveUser } from '~~/lib/auth/composables/activeUser'

definePageMeta({
  title: 'Dashboard',
  middleware: ['dashboard-redirect']
})

const { isLoggedIn } = useActiveUser()
</script>
