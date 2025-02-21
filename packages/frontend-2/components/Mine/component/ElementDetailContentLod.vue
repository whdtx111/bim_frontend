<template>
  <div class="content-lod">
    <section class="header py-4 px-4">
      <ElPageHeader @back="handleToContent">
        <template #title>
          <span>LOD/LOI详细信息</span>
        </template>
      </ElPageHeader>
    </section>
    <section class="form-detail px-4">
      <div class="form-detail-item">
        <span class="label">编码系统</span>
        <span class="value">
          {{ row.codeNameParamsMapList.map((item) => item.param).join(',') }}
        </span>
      </div>
      <div class="form-detail-item">
        <span class="label">交付负责人</span>
        <span class="value">{{ row.modifyUser }}</span>
      </div>
      <div class="form-detail-item">
        <span class="label">描述说明</span>
        <span class="value">{{ row.description }}</span>
      </div>
    </section>
    <section class="divider">
      <ElDivider />
    </section>
    <section class="form-detail-level px-4">
      <div class="title">
        <span>选择详细级别和信息级别</span>
      </div>
      <div class="content gap-3">
        <div class="flex flex-1 items-center">
          <span class="w-[115px]">LOD（详细级别）</span>
          <ElSelect
            v-model="row.lod"
            size="default"
            class="flex-1"
            @change="handleLodChange"
          >
            <ElOption
              v-for="{ value, label } in select.lod"
              :key="value"
              :value="value"
              :label="label"
            ></ElOption>
          </ElSelect>
        </div>
        <div class="flex flex-1 items-center">
          <span class="w-[110px]">LOI（详细级别）</span>
          <ElSelect
            v-model="row.loi"
            size="default"
            class="flex-1"
            @change="handleLoiChange"
          >
            <ElOption
              v-for="{ value, label } in select.loi"
              :key="value"
              :value="value"
              :label="label"
            ></ElOption>
          </ElSelect>
        </div>
      </div>
    </section>
    <section class="tab p-4">
      <section>
        <ElTabs v-model="tab.active" type="card">
          <ElTabPane
            v-for="{ label, name } in tab.list"
            :name="name"
            :label="label"
          ></ElTabPane>
        </ElTabs>
      </section>
      <section class="tab-content">
        <template v-if="tab.active === 'lod'">
          <section class="drawing">
            <div class="title">图纸示例</div>
            <ElImage :src="LodLevel"></ElImage>
          </section>
          <section class="description mb-4">
            <div class="title">{{ lodMap[row.lod]?.description.title }}</div>
            <div class="content">
              <span>{{ lodMap[row.lod]?.description.content }}</span>
            </div>
          </section>
          <section class="purpose mb-4">
            <div class="title">{{ lodMap[row.lod].purpose.title }}</div>
            <div class="content">
              <span>
                {{ lodMap[row.lod].purpose.content }}
              </span>
            </div>
          </section>
        </template>
        <template v-if="tab.active === 'loi'">
          <section class="description mb-4">
            <div class="title">{{ loiMap[row.loi]?.description.title }}</div>
            <div class="content">
              <span>{{ loiMap[row.loi]?.description.content }}</span>
            </div>
          </section>
          <section class="purpose mb-4">
            <div class="title">{{ loiMap[row.loi].purpose.title }}</div>
            <div class="content">
              <span>
                {{ loiMap[row.loi].purpose.content }}
              </span>
            </div>
          </section>
        </template>
      </section>
    </section>
    <section class="footer-btn">
      <ElButton type="primary" size="default" @click="handleConfirmExchange">
        确定替换
      </ElButton>
    </section>
  </div>
</template>

<script lang="tsx" setup>
import { ElPageHeader } from 'element-plus'
import { useAppStore } from '~/lib/core/helpers/pinia'
import { useDict } from '~/lib/common/helpers/dict'
import LodLevel from '~/assets/images/lod-level.png'
import { head } from 'lodash-es'
import { FetchService } from '~/lib/server/fetch/service'

const appStore = useAppStore()

const fetchService = new FetchService()

const props: any = defineProps({
  row: {
    type: Object,
    default: () => {}
  }
})
const emits = defineEmits(['to-content'])

const lodMap: any = {
  100: {
    description: {
      title: 'LOD-100（概念设计阶段）',
      content:
        '模型提供了建筑物的形状、大小和位置的基本表示。它是概念设计和项目研究可行性的起点，提供最少的细节和准确性。'
    },
    purpose: {
      title: '目的',
      content:
        '这是最初步的阶段，模型主要用于概念设计。它可以帮助设计师和业主快速确定项目的规模、位置关系等基本要素'
    }
  },
  200: {
    description: {
      title: 'LOD-200（方案设计阶段）',
      content:
        '方案设计阶段包括更具体的元素，如近似数量、大小、形状和位置。建筑的外形更加精确，包括基本的建筑元素如外墙、屋顶等的大致轮廓，也会有一些主要空间的划分，但对于建筑构件的细节还不明确。'
    },
    purpose: {
      title: '目的',
      content: '它有助于早期设计开发，使利益相关者能够观察关系并做出明智的决策。'
    }
  },
  300: {
    description: {
      title: 'LOD-300（详细设计阶段）',
      content:
        '模型包含精确的几何信息，包括建筑物组件的准确尺寸、形状和位置，柱子、梁等结构构件的详细几何形状和连接方式。'
    },
    purpose: {
      title: '目的',
      content:
        '它有助于不同专业之间的协调并支持施工文件的制作。这个阶段的模型可以用于工程量计算、碰撞检查等工作。'
    }
  },
  400: {
    description: {
      title: 'LOD-400（施工阶段）',
      content:
        '模型具有非常高的详细程度。除了精确的几何和非几何信息外，还包含了施工安装信息，如预制构件的加工细节、施工顺序和施工进度安排等。'
    },
    purpose: {
      title: '目的',
      content: '这个阶段的模型可以指导现场施工，帮助施工人员理解施工流程和要求。'
    }
  },
  500: {
    description: {
      title: 'LOD-500（竣工/运维阶段）',
      content:
        '模型具有最高级别的细节，代表经现场调查和其他来源验证的已安装建筑构件的准确物理状况和配置。包含了完整的建筑信息，包括设备的详细参数、维护计划、保修信息等。'
    },
    purpose: {
      title: '目的',
      content: '用于设施管理和运维，如建筑性能模拟、施工进度模拟和成本控制分析等。'
    }
  }
}

const loiMap: any = {
  100: {
    description: {
      title: 'LOI-100（基础信息）',
      content:
        '模型仅包含最基本的几何信息，如简单的形状和尺寸，几乎没有非几何信息，信息之间也很少有关联。这种情况下，模型主要用于视觉展示或最初步的空间分析。'
    },
    purpose: {
      title: '目的',
      content:
        '这是构件的早期阶段，包括构件名称、类型和基本属性等基本信息。它提供了对构件组件的基本理解，但缺少详细的数据属性。'
    }
  },
  200: {
    description: {
      title: 'LOI-200（描述信息）',
      content:
        '通过合并描述性属性（如类型、材质等）来扩展基本信息。该级别增强了模型在设计和采购活动中的实用性。'
    },
    purpose: {
      title: '目的',
      content: '除几何信息，增加了部分描述信息，用于初步设计审核等工作。'
    }
  },
  300: {
    description: {
      title: 'LOI-300（指定信息）',
      content:
        '包含与性能要求、标准合规性和安装准则相关的指定信息。并且信息之间开始有一定的逻辑关联，例如可以根据几何尺寸和材料类型大致计算构件成本。'
    },
    purpose: {
      title: '目的',
      content: '增加了部分特定信息，用于初步设计审核、成本估算等工作。'
    }
  },
  400: {
    description: {
      title: 'LOI-400（定量信息）',
      content: '对构建组件的数量、尺寸和功能等信息的量化，具有精确的用料施工等信息。'
    },
    purpose: {
      title: '目的',
      content: 'LOI 400 促进了成本估算、调度和资产管理等流程工作。'
    }
  },
  500: {
    description: {
      title: 'LOI-500（验证信息）',
      content:
        'LOI500具体最高级别的信息，包括详细的性能参数（如建筑的能耗性能、结构的力学性能等）、精确的成本数据（包括材料成本、施工成本、运营成本等）以及详细的进度计划信息。它确保了设施持续运营和维护信息的准确性和可靠性。'
    },
    purpose: {
      title: '目的',
      content:
        '用于设施管理，例如根据设备的运行时间和状态安排维护保养工作，提高建筑的运营效率。'
    }
  }
}

const select = computed(() => {
  const { files, propertyMgt } = props.row
  const loi = propertyMgt
    .map((item: any) => item['基本信息_LOI'])
    .map((loi: string) => {
      return {
        label: loi,
        value: loi
      }
    })
  const lod = files
    .map((item: any) => item['lod'])
    .map((lod: string) => {
      return {
        label: lod,
        value: lod
      }
    })
  return {
    lod,
    loi
  }
})
/*
const select = ref({
  ...appStore.dictSelect,
  loi: useDict().loi
})
*/

const tab = ref({
  active: 'lod',
  list: [
    { name: 'lod', label: '详细级别（LOD）' },
    { name: 'loi', label: '信息级别（LOI）' }
  ]
})
const handleToContent = () => {
  emits('to-content')
}

const handleSetDefault = () => {
  const { lodNow, loiNow } = props.row
  props.row.lod = lodNow || head(unref(select).lod).value
  props.row.loi = loiNow || head(unref(select).loi).value
}

const handleLodChange = () => {
  tab.value = {
    ...unref(tab),
    active: 'lod'
  }
}

const handleLoiChange = () => {
  tab.value = {
    ...unref(tab),
    active: 'loi'
  }
}

const handleConfirmExchange = () => {
  const {
    row: { loiNow, loi, lodNow, lod }
  } = props
  if (Number(lod) === Number(lodNow) && Number(loi) === Number(loiNow)) {
    ElMessage.warning('请选择要替换的LOI或LOD')
    return false
  }
  ElMessageBox({
    title: '提示',
    message: () => {
      return (
        <>
          <div class="flex gap-2">
            <div class="text-xs flex items-center">
              <span>是否确认变更当前构件：</span>
            </div>
            <div class="flex gap-1">
              <div class="text-xs flex items-center">
                {Number(lodNow) !== Number(lod) ? (
                  <span class="pr-1">{`【LOD ${lodNow} -> LOD ${lod} 】`}</span>
                ) : null}
              </div>
              <div class="text-xs flex items-center">
                {Number(loiNow) !== Number(loi) ? (
                  <span class="pr-1">{`【LOI ${loiNow} -> LOI ${loi} 】`}</span>
                ) : null}
              </div>
            </div>
          </div>
          <div class="mt-3">说明：</div>
          <div>1、前往Revit插件接收构件数据，Revit将同步构件文件和属性数据；</div>
          <div>2、Revit插件上传构件更新模型查看器构件数据；</div>
          <div>
            3、Revit插件接收/上传构件数据期间，不可编辑构件，否则将导致同步失败！
          </div>
        </>
      )
    },
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    showCancelButton: true,
    type: 'warning',
    draggable: true,
    buttonSize: 'default',
    customStyle: {
      width: '530px',
      minWidth: '530px'
    }
  }).then(async () => {
    const {
      row: { id, lod, loi }
    } = props
    const params = {
      id,
      lodNow: lod,
      loiNow: loi
    }
    const { success, msg } = (await fetchService.bodyPost(
      '/sp/elementLibrary/updateNow.do',
      params
    )) as any
    if (success) {
      ElMessage.success('操作成功')
    } else {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      ElMessage.error(msg)
    }
  })
}

onMounted(() => {
  handleSetDefault()
})
</script>

<style scoped lang="scss">
.content-lod {
  :deep .header {
    .el-page-header {
      &__back {
        .el-page-header__icon {
          font-size: 20px;
        }

        .el-page-header__title {
          font-size: 18px;
          font-weight: 600;
        }
      }

      .el-divider {
        display: none;
      }
    }
  }

  .form-detail {
    display: flex;
    flex-direction: column;
    gap: 10px;

    &-item {
      display: flex;
      align-items: center;
      gap: 20px;
      font-size: 14px;

      .label {
        width: 70px;
        flex: none;
      }
    }

    &-level {
      display: flex;
      flex-direction: column;
      gap: 6px;

      > .title {
        font-size: 14px;
      }

      .content {
        display: flex;
        flex-direction: row !important;
        font-size: 14px;
      }
    }
  }

  :deep .tab {
    font-size: 14px;

    .el-tabs {
      &__header {
        background: var(--Color-Fill-fill-color-light, rgba(245, 247, 250, 1));
        margin-bottom: 0 !important;

        .el-tabs__nav-scroll {
          padding-left: 0;

          .el-tabs__nav {
            border-right: none;
          }

          .el-tabs__item {
            &.is-active {
              background-color: #fff;
            }
          }
        }
      }
    }

    &-content {
      border: 1px solid var(--el-border-color);
      padding: 16px;
      margin-bottom: 28px;
    }

    .title-overview {
      font-size: 14px;
      font-weight: 600;
    }

    .drawing {
      .title {
        font-size: 14px;
        font-weight: 600;
        color: rgba(78, 89, 105, 1);
      }
    }

    .description {
      .title {
        font-size: 14px;
        font-weight: 600;
        color: rgba(78, 89, 105, 1);
      }

      .content {
        color: rgba(134, 144, 156, 1);
      }
    }

    .purpose {
      .title {
        font-size: 14px;
        font-weight: 600;
        color: rgba(78, 89, 105, 1);
      }

      .content {
        color: rgba(134, 144, 156, 1);
      }
    }
  }

  .footer-btn {
    background: #fff;
    position: absolute;
    width: 100%;
    height: 40px;
    bottom: 0;
    right: 16px;
    display: flex;
    align-items: end;
    justify-content: flex-end;
  }
}
</style>
