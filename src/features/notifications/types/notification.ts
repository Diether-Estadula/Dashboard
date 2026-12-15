export type NotificationTone = 'blue' | 'green' | 'orange' | 'violet'

export type DashboardNotification = {
  id: string
  title: string
  message: string
  time: string
  icon: string
  tone: NotificationTone
  unread: boolean
}
