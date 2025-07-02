<template>
  <ElDropdown
    ref="dropdownRef"
    trigger="manual"
    size="default"
    popper-class="dropdown"
    v-bind="$attrs"
    @command="handleCommand"
  >
    <slot v-if="slots.default"></slot>
    <div v-else></div>
    <template #dropdown>
      <ElDropdownMenu>
        <ElDropdownItem
          v-for="{ command, label } in dropdownItems"
          :key="command"
          :command="command"
        >
          {{ label }}
        </ElDropdownItem>
      </ElDropdownMenu>
    </template>
  </ElDropdown>
</template>

<script setup>
const slots = useSlots()

const props = defineProps({
  dropdownItems: {
    type: Array,
    default: () => {
      return [{ command: 'createFolder', label: '新建文件夹', icon: '' }]
    }
  }
})

const emits = defineEmits(['tree-action'])

const dropdownRef = ref(null)
const isDropdownVisible = ref(false)

const showDropdown = async (event) => {
  event.preventDefault()
  // 如果正在显示，则先关闭
  if (isDropdownVisible.value) {
    dropdownRef.value?.handleClose()
    isDropdownVisible.value = false
  }
  const { clientX: x, clientY: y } = event

  // 等待 DOM 更新
  await nextTick()

  const dropdownEl = dropdownRef.value.$el
  if (dropdownEl) {
    dropdownEl.style.left = `${x}px`
    dropdownEl.style.top = `${y}px`
    dropdownEl.style.position = 'fixed'
    dropdownEl.style.zIndex = 9999
  }
  dropdownRef.value?.handleOpen() // 显示菜单
  isDropdownVisible.value = true
}

const handleCommand = (command) => {
  const dropdownItem = props.dropdownItems.find((item) => item.command === command)
  emits('tree-action', dropdownItem)
}

defineExpose({
  showDropdown
})
</script>

<style>
.dropdown {
  .el-popper__arrow {
    display: none;
  }
}
</style>
