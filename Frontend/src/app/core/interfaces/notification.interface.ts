export interface iNotificationPayload {
  title: string;
  description: string;
  usersId?: string[];
  isActive?: boolean;
  repeatInterval?: string;
}

export interface iNotificationResponse {
  id: string;
  title: string;
  description: string;
  usersId: string[];
  isActive: boolean;
  repeatInterval: string;
  isRecurring: boolean;
  createdAt: string;
  updatedAt: string;
  notificationUsers?: iNotificaionUsersResponse[];
}

export interface iNotificaionUsersResponse {
  id: string;
  notificationId: string;
  userId: string;
  isRead: boolean;
  deletedAt: string;
  createdAt: string;
  updatedAt: string;
}
