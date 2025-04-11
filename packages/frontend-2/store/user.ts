import { FetchService } from '~/lib/server/fetch/service'

// @ts-ignore
export const useUserStore: any = defineStore('user', {
  state: () => {
    return {
      userPermissions: [],
      userPermissionsAll: [],
      userInfo: {},
      token: '',
      refreshToken: '',
      platformAdminEmailAllowList: [
        'smartlinks@smartlinks.com',
        'admin@smartlinks.com'
      ],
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
  persist: {
    enabled: true, // 启用持久化
    strategies: [
      {
        key: 'USER_PERMISSION', // 存储的 key，默认为 store 的 id（'user'）
        storage: process.client ? localStorage : null // 存储方式，默认为 localStorage
      }
    ]
  },
  getters: {
    hasAllowVisitPlatform(state) {
      return state.platformAdminEmailAllowList.includes(state.userInfo?.email)
    }
  },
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
    handleSetToken(token: string) {
      this.token = token
    },
    handleSetRefreshToken(refreshToken: string) {
      this.refreshToken = refreshToken
    },
    handleSetUserInfo(useInfo: any) {
      this.userInfo = useInfo
    },
    handleSetUserPermissionsAll(userPermission: any) {
      this.userPermissionsAll = userPermission
    },
    handleGetUserPermission() {
      const route = useRoute()
      const streamId = route.params.id
      this.userPermissions = this.userPermissionsAll.filter(
        (item: any) => item.streamId === streamId
      )
    },
    async handleGetUserPermissionByUserId() {
      const fetchService = new FetchService()
      const route = useRoute()
      const params = {
        userId: this.userInfo.id,
        streamId: route.params.id
      }
      const { success, data } = (await fetchService.get(
        '/sp/role/getRoleAuthByUserId.do',
        params
      )) as any
      if (success) {
        // this.userPermissions = data ?? []
      }
    }
  }
})
