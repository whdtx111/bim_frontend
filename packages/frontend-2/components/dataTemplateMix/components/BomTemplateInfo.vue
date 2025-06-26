<template>
  <section class = "info-preview">
    <ElTabs v-model="tab.active" type="border-card">
      <ElTabPane
        v-for="{ name, label } in tab.list"
        :key="name"
        :name="name"
        :label="label"
      ></ElTabPane>
    </ElTabs>
    <DataTemplateMixComponentsBomTemplateInfoProjectInfo
      v-show="tab.active === 'projectInfo'"
      ref="projectInfoRef"
    />
    <BomList
      v-show="tab.active === 'bomList'"
      ref="bomListRef"
    />
  </section>
</template>

<script lang="ts" setup>
import BomList from './bomTemplateInfo/BomList.vue'
const projectInfoRef = ref()
const bomListRef = ref()
const tab = ref({
  active: 'projectInfo',
  list: [
    { name: 'projectInfo', label: '项目信息', ref: projectInfoRef },
    { name: 'bomList', label: 'BOM清单', ref: bomListRef },
  ]
})
</script>

<style scoped lang="scss">

@mixin tab-content {
  content: '';
  position: absolute;
  top: 1px;
  left: -5px;
  right: 0;
  bottom: 0;
  z-index: 1;
  background-color: #fff;
  box-shadow: 0 0 12px 0 rgba(0, 0, 0, 0.1215686275);
  border: 1px solid rgba(208, 213, 221, 1);
  transform: skew(17deg);
  height: 34px;
}

.info-preview {
  width: 100%;
  height: 100%;
  padding: 12px;

  :deep .el-tabs {
    background-color: transparent;
    border: none;
    visibility: hidden;
    &__header {
      border: none;
      background: transparent;
    }

    &__content {
      display: none;
      height: 0;
    }

    &__item {
      border: none;
      background: transparent;
      box-shadow: 0px -2px 4px 0px rgba(0, 0, 0, 0.1) inset;
      height: 36px;

      &:first-child {
        /*clip-path: polygon(0 0, 86px 0, 160px 200px, 0 200px);
        border: 1px solid rgba(208, 213, 221, 1);*/
        width: 100px;

        &::before {
          content: '项目信息';
          z-index: 2;
          position: absolute;
          left: 18px;
          visibility: visible;
        }

        &::after {
          @include tab-content;
          transform: skew(0deg);
          left: 1px;
          border-bottom: none;
          visibility: visible;
        }
      }

      &:nth-child(2) {
        width: 100px;

        &::before {
          content: 'BOM清单';
          z-index: 2;
          position: absolute;
          left: 12px;
          visibility: visible;
        }

        &::after {
          @include tab-content;
          border-bottom: none;
          visibility: visible;
        }
      }

      &.is-active {
        background: linear-gradient(180deg, #d6e4ff 0%, #ffffff 100%);

        &:first-child {
          &::after {
            border: 1px solid rgba(208, 213, 221, 1);
          }
        }

        &::before {
          font-weight: 600;
        }

        &::after {
          background: linear-gradient(180deg, #d6e4ff 0%, #ffffff 100%);
          border-bottom: none;
        }
      }
    }
  }

  .content {
    height: calc(100% - 36px);
  }

  :deep .el-table--enable-row-hover .el-table__body tr {
    &:hover {
      > td.el-table__cell {
        background-color: transparent;
      }

      > td.hover-cell {
        background-color: transparent;
      }
    }

    &.hover-row {
      > td.el-table__cell {
        background-color: transparent;
      }
    }

    > td.hover-cell {
      background-color: transparent;
    }

    > td.el-table__cell {
      &:hover {
        background-color: var(--el-color-primary-light-9);
      }
    }
  }
}
</style>
