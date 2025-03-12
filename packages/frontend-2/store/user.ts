import { useActiveUser } from '~/lib/auth/composables/activeUser'
import { FetchService } from '~/lib/server/fetch/service'

export const useUserStore = defineStore('user', {
  state: () => {
    return {
      userPermissions: [],
      permissionList: [
        {
          label: '项目空间',
          name: 'projectSpace',
          value: '1',
          list: [
            /*   { label: '无权限', name: 'noPermission', value: '0' },*/
            { label: '查看', name: 'view', value: '1' },
            { label: '编辑', name: 'edit', value: '2' }
          ]
        },
        /* {
          label: '资源空间',
          name: 'resourceSpace',
          value: '2',
          list: [
            { label: '无权限', name: 'noPermission', value: '0' },
            { label: '查看', name: 'view', value: '1' },
            { label: '编辑', name: 'edit', value: '2' }
          ]
        },*/
        {
          label: '数据模板',
          name: 'dataTemplate',
          value: '0',
          list: [
            { label: '无权限', name: 'noPermission', value: '0' },
            { label: '查看', name: 'view', value: '1' },
            { label: '编辑', name: 'edit', value: '2' }
          ]
        },
        {
          label: '插件应用',
          name: 'pluginApplication',
          value: '0',
          list: [
            { label: '无权限', name: 'noPermission', value: '0' },
            { label: '查看', name: 'view', value: '1' },
            { label: '编辑', name: 'edit', value: '2' }
          ]
        },
        {
          label: '权限管理',
          name: 'permissionMgt',
          value: '0',
          list: [
            { label: '无权限', name: 'noPermission', value: '0' },
            { label: '查看', name: 'view', value: '1' },
            { label: '管理', name: 'management', value: '2' }
          ]
        }
      ]
    }
  },
  getters: {},
  actions: {
    hasPermission(permissionCodes: any) {
      if (
        permissionCodes &&
        permissionCodes instanceof Array &&
        permissionCodes.length > 0
      ) {
        if (permissionCodes.includes('*')) {
          return true
        }
        const modulePermissionObj = permissionCodes.reduce((acc, cur) => {
          const [module, permStr] = cur.split(':')
          acc[module] = permStr?.split(',')
          return acc
        }, {})
        return this.userPermissions.some((permission: any) => {
          if (modulePermissionObj.hasOwnProperty(permission.authName)) {
            const authPoint = modulePermissionObj[permission.authName]
            return authPoint.includes(permission.authLevel)
          }
        })
      }
    },
    async handleGetUserPermissionByUserId(userId: string) {
      const fetchService = new FetchService()
      const route = useRoute()
      const params = {
        userId,
        streamId: route.params.id
      }
      const { success, data } = (await fetchService.get(
        '/sp/role/getRoleAuthByUserId.do',
        params
      )) as any
      if (success) {
        this.userPermissions = data ?? []
      }
    }
  }
})
