
export type NotificationTargetType =
  | 'ALL_ACTIVE_USERS'
  | 'SELECTED_USERS'

export interface SendNotificationRequest {
  title: string
  body: string
  targetType: NotificationTargetType
  userIds: string[]
}

export interface SendNotificationResponse {
  notificationId: string
  targetType: NotificationTargetType
  totalDevices: number
  successfulDeliveries: number
  failedDeliveries: number
}
