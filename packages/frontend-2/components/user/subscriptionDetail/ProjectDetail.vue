<template>
  <div class="project-detail">
    <section class="header">
      <div>项目明细</div>
    </section>
    <section class="content table">
      <ElAutoResizer>
        <template #default="{ height, width }">
          <ElTable
            ref="tableRef"
            v-loading="table.loading"
            :data="table.data"
            :height="height"
            show-overflow-tooltip
          >
            <template #empty>
              <ElEmpty description="没有找到相关数据，试试更换条件筛选或搜索" />
            </template>
            <ElTableColumn label="项目名称" prop="projectName"></ElTableColumn>
            <ElTableColumn label="存储空间用量" prop="usedStorage" width="380">
              <template #default="{ row }">
                <span>
                  <ElProgress :percentage="row.usedStorage"></ElProgress>
                </span>
              </template>
            </ElTableColumn>
            <ElTableColumn
              label="团队人员数量"
              prop="teamNum"
              width="180"
            ></ElTableColumn>
            <ElTableColumn label="项目拥有者" prop="name">
              <template #default="{ row }">
                <div class="flex items-center gap-1">
                  <ElAvatar :src="row.avatar" size="small"></ElAvatar>
                  <span>{{ row.name }}</span>
                </div>
              </template>
            </ElTableColumn>
            <ElTableColumn
              label="创建时间"
              prop="createTime"
              width="180"
            ></ElTableColumn>
            <ElTableColumn
              label="到期时间"
              prop="onlineTime"
              width="180"
            ></ElTableColumn>
          </ElTable>
        </template>
      </ElAutoResizer>
    </section>
  </div>
</template>
<script lang="ts" setup>
import { ElEmpty, ElProgress, ElTable, ElTableColumn } from 'element-plus'

const table = ref({
  data: [
    {
      avatar: '',
      userName: '张三',
      name: '试用版',
      status: '1',
      projectNum: 999,
      projectPersonNum: 2,
      storeSpaceNum: 20,
      storeSpaceUnit: 'G',
      serviceLife: 33,
      price: 0,
      discount: 20,
      createTime: '2025.01.01  12:24',
      onlineTime: '2025.01.01  16:30',
      offlineTime: null
    },
    {
      avatar: '',
      userName: '李四',
      name: '个人版',
      status: '0',
      projectNum: 2,
      projectPersonNum: 999,
      storeSpaceNum: 20,
      storeSpaceUnit: 'T',
      serviceLife: 40,
      price: 0,
      discount: null,
      createTime: '2025.01.01  12:24',
      onlineTime: '2025.01.01  16:30',
      offlineTime: null
    }
  ],
  total: 0,
  loading: false
})
</script>

<style scoped lang="scss">
.project-detail {
  height: calc(100% - 336px - 24px);
  .header {
    font-size: 20px;
    font-weight: 700;
    color: rgba(0, 0, 0, 1);
    margin: 24px 0 12px 0;
  }
  .content {
    width: 100%;
    height: calc(100% - 44px);
    background: var(--Color-Background-bg-color, rgba(255, 255, 255, 1));
    box-shadow: 0px 0px 6px 0px rgba(0, 0, 0, 0.12);
  }
}
</style>
