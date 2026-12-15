export type UserRole = 'Administrator' | 'Manager' | 'Editor' | 'Viewer'
export type UserStatus = 'Active' | 'Deactivated'
export type UserDialogMode = 'create' | 'view' | 'edit' | 'delete'

export type ManagedUser = {
  id: string
  name: string
  avatarUrl: string
  email: string
  role: UserRole
  department: string
  joined: string
  status: UserStatus
}

export type UserAccountFormValues = Pick<ManagedUser, 'name' | 'email' | 'role' | 'department'>
