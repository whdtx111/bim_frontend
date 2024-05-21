<template>
  <ProjectsDashboardNew />
</template>
<script setup lang="ts">
import { useActiveUser } from '~~/lib/auth/composables/activeUser'

definePageMeta({
  title: 'Dashboard',
  middleware: ['dashboard-redirect']
})

const navActive = useState('navActive');

const { isLoggedIn } = useActiveUser()

onMounted(() => {
  navActive.value = 1;
})
</script>
