<template>
  <section-card :elevation="4">
    <template #header>
      <v-icon small class="mr-2 mb-1">mdi-exit-run</v-icon>
      <span class="d-inline-block">退出团队</span>
    </template>
    <v-card-text class="d-flex justify-space-between align-center">
      <div>
        只要你不是唯一的所有者，你就可以把自己从这个团队中移除合作者名单。
      </div>
      <div class="ml-1">
        <v-btn color="primary" @click="dialogOpen = true">退出</v-btn>
      </div>
    </v-card-text>
    <!-- Confirmation dialog -->
    <v-dialog
      v-model="dialogOpen"
      max-width="500"
      :fullscreen="$vuetify.breakpoint.xsOnly"
    >
      <v-card>
        <v-toolbar color="primary" dark flat class="mb-4">
          <v-app-bar-nav-icon style="pointer-events: none">
            <v-icon>退出运行</v-icon>
          </v-app-bar-nav-icon>
          <v-toolbar-title>是否确定退出</v-toolbar-title>
          <v-spacer></v-spacer>
          <v-btn icon @click="dialogOpen = false"><v-icon>关闭</v-icon></v-btn>
        </v-toolbar>
        <v-card-text>
          把你从合作者名单上删除是不可逆转的，你可以回到列表的唯一方法是如果一个团队所有者邀请你回来
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn text @click="dialogOpen = false">取消</v-btn>
          <v-btn color="error" @click="leaveStream">退出团队</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </section-card>
</template>
<script lang="ts">
import Vue from 'vue'
import SectionCard from '@/main/components/common/SectionCard.vue'
import { LeaveStreamDocument } from '@/graphql/generated/graphql'
import { convertThrowIntoFetchResult } from '@/main/lib/common/apollo/helpers/apolloOperationHelper'

export default Vue.extend({
  name: 'LeaveStreamPanel',
  components: {
    SectionCard
  },
  props: {
    streamId: {
      type: String,
      required: true
    }
  },
  data: () => ({
    dialogOpen: false
  }),
  methods: {
    async leaveStream() {
      const { streamId } = this

      const results = await this.$apollo
        .mutate({
          mutation: LeaveStreamDocument,
          variables: { streamId }
        })
        .catch(convertThrowIntoFetchResult)

      const { data, errors } = results

      if (data?.streamLeave) {
        this.$triggerNotification({
          text: "You've removed yourself from the stream's collaborators"
        })
        this.dialogOpen = false
        this.$emit('removed')
      } else {
        const errMsg = errors?.[0]?.message || 'An unexpected issue occurred'
        this.$triggerNotification({
          text: errMsg,
          type: 'error'
        })
      }
    }
  }
})
</script>
