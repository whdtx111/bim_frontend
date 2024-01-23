// 常用说法的汉化函数
export function roleCNName(role: string | undefined) {
  if (role === undefined) {
    return ''
  }
  let CNName = ''
  switch (role.toLowerCase()) {
    case 'admin':
      CNName = '管理员'
      break
    case 'archiveduser':
      CNName = '归档用户'
      break
    case 'user':
      CNName = '普通用户'
      break
    case 'contributor':
      CNName = '工程师'
      break
    case 'owner':
      CNName = '创建者'
      break
    case 'reviewer':
      CNName = '审核员'
      break
    default:
      break
  }
  return CNName
}
