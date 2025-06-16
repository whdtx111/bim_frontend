type dataType =
  | 'ElInput'
  | 'ElSelect'
  | 'ElDatePicker'
  | 'ElDateTimePicker'
  | 'ElInputNumber'
  | 'ElMultipleSelect'

type FieldType = 'project' | 'property' | 'component' | 'meta'

interface fieldsItem {
  name: string
  unit?: string
  code?: string
  dataType: dataType
  required: 0 | 1
  id?: string
  value?: string
  fieldCode?: string
  tag: FieldType
}

type CustomField = fieldsItem

export { CustomField, dataType, FieldType }
