<template>
    <div class="page-cardview-card ml-2">
      <div class="px-3 py-2 text-right" @click="($event) => $emit('close')">
        <el-icon class="cursor-pointer"><Close /></el-icon>
      </div>
      <div class="page-cardview-card-content px-3 py-5 flex flex-row items-center">
        <div class="page-cardview-card-info flex-1">
          <h3 class="mb-2">{{ model.displayName }}</h3>
          <div>创建时间：{{ createdAt }}</div>
          <div>更新时间：{{ updatedAt }}</div>
          <div>创建人：黎晖</div>
          <div>版本数量：{{ model.versionCount.totalCount }}</div>
          <el-button 
            type="primary"
            style="width: 180px;height: 35px;font-size: 16px;"
            class="mt-2"
            @click="handleRoute"
            >3D视图快速查看</el-button>
        </div>
        <div class="flex-1" style="height: 200px;">
          <PreviewImage :preview-url="model.previewUrl" />
        </div>
      </div>
      <el-tabs v-model="activeName" class="page-cardview-card-tabs">
        <el-tab-pane label="文件管理" name="first">
          <ProjectPageModelsTabPane :model="model" :project="project" />
        </el-tab-pane>
        <el-tab-pane label="图纸管理" name="second">图纸管理</el-tab-pane>
        <el-tab-pane label="版本管理" name="third">版本管理</el-tab-pane>
      </el-tabs>
    </div>
</template>
<script setup lang="ts">
  import dayjs from "dayjs"
  import {
    ProjectPageLatestItemsModelsFragment,
    ProjectPageModelsCardProjectFragment
  } from '~~/lib/common/generated/gql/graphql'
  import { modelRoute, modelVersionsRoute } from '~~/lib/common/helpers/route'

  const props = defineProps<{
    model:ProjectPageLatestItemsModelsFragment
    project: ProjectPageModelsCardProjectFragment
  }>();

  const emit = defineEmits<{
    (e: 'close'): void
  }>();

  const router = useRouter();

  console.log('props:', props, 'router:', router);

  const activeName = ref<string>('first');

  const model = computed(() => props.model);
  const project = computed(() => props.project);
  const createdAt = computed(() => dayjs(model.value.createdAt).format('YYYY-MM-DD HH:mm'));
  const updatedAt = computed(() => dayjs(model.value.updatedAt).format('YYYY-MM-DD HH:mm'));

  const handleRoute = () => {
    const path = modelRoute(project.value.id, model.value.id);
    router.push(path);
  }
</script>
<style scoped>
  .page-cardview-card{
    width: 650px;
    height: 680px;
    background-color: #fff;
    border-radius: 5px;
    box-shadow: 0px 0px 12px rgba(0, 0, 0, 0.12);
    &-content{
      border-top: 1px solid #d4d4d4;
    }
    &-info{
      h3{
        font-size: 18px;
        font-family: 'PingFang Semibold';
      }
      div{
        width: 280px;
        text-overflow: ellipsis;
        overflow: hidden;
        word-break: break-all;
        white-space: nowrap;
        color: #94959C;
      }
    }
    :deep(&-tabs){
      height: calc(680px - 281px);
      display: flex;
      flex-flow: column nowrap;
      .el-tabs__nav-scroll{
        padding: 0 20px;
      }
      .el-tabs__header{
        margin: 0;
      }
      .el-tabs__content{
        flex: 1;
      }
    }
  }
</style>