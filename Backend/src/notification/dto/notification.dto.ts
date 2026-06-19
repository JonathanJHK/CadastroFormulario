export class NotificationDto {
  title: string;
  description: string;
  isRecurring: boolean;
  repeatInterval?: string;
  usersId: string[];
  isActive: boolean;
}
