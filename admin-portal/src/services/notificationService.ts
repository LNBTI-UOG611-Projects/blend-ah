
import { apiJson } from './apiClient'
import type {
  SendNotificationRequest,
  SendNotificationResponse,
} from '../types/notification'

export function sendNotification(
  request: SendNotificationRequest
): Promise<SendNotificationResponse> {
  return apiJson<SendNotificationResponse>(
    '/api/admin/notifications',
    'POST',
    request
  )
}
