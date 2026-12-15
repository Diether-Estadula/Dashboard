import { reactive } from 'vue'

export type EditableProfileDetails = {
  name: string
  phone: string
  address: string
  position: string
  employeeId: string
}

export type AccountProfile = EditableProfileDetails & {
  email: string
  avatarUrl: string
}

export const profile = reactive<AccountProfile>({
  name: 'Alex Morgan',
  email: 'alex@northstar.co',
  phone: '+63 9171234567',
  address: '123 Market Street, San Francisco, CA 94105',
  position: 'Store Owner',
  employeeId: 'NS-0001',
  avatarUrl: '/images/avatars/default-user.svg',
})
