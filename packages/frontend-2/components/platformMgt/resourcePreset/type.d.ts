type elementType =
  | 'ElInput'
  | 'ElSelect'
  | 'ElDatePicker'
  | 'ElDateTimePicker'
  | 'ElInputNumber'
  | 'ElMultipleSelect'

interface fieldsItem {
  fieldName: string
  unit: string
  elementType: elementType
  required: boolean
  id?: string
  fieldValue?: string
  fieldCode: string
}

type CustomField = fieldsItem

export { CustomField, elementType }
