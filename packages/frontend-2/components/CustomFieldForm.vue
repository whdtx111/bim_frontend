<template>
  <component
    :is="components[field.elementType]"
    v-model="form.customFields[field.fieldCode]"
  >
    <ElOption
      v-for="option in (field.fieldValue || '').split(',')"
      :key="option"
      :value="option"
      :label="option"
      v-if="field.elementType.includes('Select')"
    ></ElOption>
    <template #suffix v-if="field.elementType.includes('Input')">
      <span>{{ field.unit }}</span>
    </template>
  </component>
</template>
<script lang="ts" setup>
import { ref } from 'vue'
import { CustomField } from './platformMgt/resourcePreset/type'
import { ElInput, ElInputNumber, ElSelect, ElDatePicker } from 'element-plus'
import ElMultipleSelect from '@/components/ElMultipleSelect.vue'
import ElDateTimePicker from '@/components/ElDateTimePicker.vue'
const props = defineProps<{
  field: CustomField
  form: { customeField: Record<string, string> }
}>()

const components = ref({
  ElInput,
  ElInputNumber,
  ElSelect,
  ElDatePicker,
  ElDateTimePicker,
  ElMultipleSelect: ElMultipleSelect
})
</script>
