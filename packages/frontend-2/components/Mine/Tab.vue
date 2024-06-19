<template>
    <div class="page-minetab w-[20%] bg-white min-w-[320px] h-full">
        <div class="page-minetab-nav">
            <div class="inline-flex flex-row">
                <div 
                    v-for="item in tabs"
                    :key="item.id"
                    :class="['ml-5', 'py-3', 'cursor-pointer', item.value === active ? 'active' : '']"
                    @click="handleTabClick(item.value)"
                    >
                    <div>
                        {{ item.label }}
                    </div>
                </div>
            </div>
            <div
                class="inline-block float-right text-primary cursor-pointer py-3 pr-5"
                @click="handleTemplateDialog"
                >
                <i class="iconfont icon-jiahao"></i> 新建
            </div>
        </div>
        <slot />
    </div>
    <DialogTemplateDialog
      ref="templateDialog"
      v-model:templateVisible="showTemplateDialog"
      @add-item="handleAddItem"
    />
</template>

<script setup lang="ts">
    const props = defineProps<{
        tabs: any,
        active: string
    }>();

    const emits = defineEmits<{
        (e: 'tab-change', val: string): void
    }>();

    const showTemplateDialog = ref<boolean>(false);
    const templateDialog = ref();

    const handleTemplateDialog = () => {
        showTemplateDialog.value = true;
    }

    const handleTabClick = (val: string = '') => {
        emits('tab-change', val);
    }

    const tabs = computed(() => props.tabs);
    console.log('tabs:', tabs);

</script>
<style scoped lang="scss">
    .page-minetab{
        // height: calc(100% - 420px);
        .active{
            color: #157dec;
            border-bottom: 3px solid #157dec;
        }
        &-nav{
            border-bottom: 1px solid #eaecf0;
        }
    }
</style>