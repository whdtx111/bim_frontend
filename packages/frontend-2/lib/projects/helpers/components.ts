import { Nullable, Roles, StreamRoles } from '@speckle/shared'
import { LimitedUserAvatarFragment } from '~~/lib/common/generated/gql/graphql'

export type ProjectCollaboratorListItem = {
  id: string
  title: string
  user: Nullable<LimitedUserAvatarFragment>
  role: string
  inviteId: Nullable<string>
}

export type SelectableStreamRole = StreamRoles | 'delete'

export const roleSelectItems: Record<
  SelectableStreamRole | string,
  { id: SelectableStreamRole; title: string }
> = {
  [Roles.Stream.Owner]: {
    id: Roles.Stream.Owner,
    title: '所有者'
  },
  [Roles.Stream.Contributor]: {
    id: Roles.Stream.Contributor,
    title: '可编辑'
  },
  [Roles.Stream.Reviewer]: {
    id: Roles.Stream.Reviewer,
    title: '可查看'
  },
  ['delete']: {
    id: 'delete',
    title: '移除'
  }
}

export enum CommentPermissions {
  Anyone = 'anyone',
  TeamMembersOnly = 'team'
}

export const commentPermissionsSelectItems: Record<
  CommentPermissions,
  { id: CommentPermissions; title: string }
> = {
  [CommentPermissions.Anyone]: {
    id: CommentPermissions.Anyone,
    title: '任何人都可以评论'
  },
  [CommentPermissions.TeamMembersOnly]: {
    id: CommentPermissions.TeamMembersOnly,
    title: '只有团队成员可以评论'
  }
}

export enum VersionActionTypes {
  Delete = 'delete',
  MoveTo = 'move-to',
  EditMessage = 'edit-message',
  Select = 'select',
  Share = 'share'
}
