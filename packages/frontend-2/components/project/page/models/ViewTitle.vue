<template>
    <div
        class="w-full flex flex-col pr-5 pb-3 justify-between items-start space-y-1 sm:space-y-0 sm:flex-row sm:items-center sm:justify-between sm:space-x-2"
        >
        <div class="w-full flex justify-between items-center">
            <div
            class="flex items-center space-x-2 group"
            >
                <h2 
                    class="h5 transition flex items-center" 
                >
                    <!-- <svg class="icon inline-block align-middle pr-1" style="font-size: 30px;" aria-hidden="true">
                        <use :xlink:href="icon"></use>
                    </svg> -->
                    <i :class="['iconfont', icon]" style="font-size: 24px;margin-right: 5px;"></i>
                    <span style="font-family: 'PingFang Semibold';">{{ title }}</span>
                </h2>
                <slot name="addModel" />
            </div>
            <div class="cursor-pointer" @click="handleCollapse" style="font-size: 14px;">
                <span :class="['pr-1', 'inline-block', isCollapse ? '' : 'rotate-180']">
                    <i class="iconfont icon-zhedie"></i>
                </span>
                <span>
                    {{ isCollapse ? "收起" : "展开全部" }}
                </span>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
    const props = defineProps<{
        title: string
        icon: string
        type: string
    }>();

    const collapseContext = useCollapseContext().value;
    
    const isCollapse = ref<boolean>(true);
    const type = computed(() => props.type);

    const handleCollapse = () => {
        isCollapse.value = !isCollapse.value;
        console.log('type:', type.value);
        if(type.value === 'model'){
            collapseContext.model = isCollapse.value;
        }else if(type.value === 'drawing'){
            collapseContext.drawing = isCollapse.value;
        }else if(type.value === 'document'){
            collapseContext.document = isCollapse.value;
        }
        console.log('collapseContext:', collapseContext);
    }
</script>