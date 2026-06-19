import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { iNotificationPayload, iNotificationResponse } from '@reflore/app/core/interfaces/notification.interface';
import { iPaginatedResponse } from '@reflore/app/core/interfaces/pagination.interface';
import { environment } from '@reflore/environments/environment';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class NotificationsService {
  #http = inject(HttpClient);

  createNotification(notification: iNotificationPayload): Observable<unknown> {
    return this.#http.post<unknown>(`${environment.base_url}/notifications`, notification);
  }

  getAllNotifications(page?: number, limit?: number, isRecurring?: boolean): Observable<iPaginatedResponse<iNotificationResponse>> {
    const params = new HttpParams().set('page', page.toString() || '').set('limit', limit.toString() || '').set('isRecurring', isRecurring.toString() || '');
    return this.#http.get<iPaginatedResponse<iNotificationResponse>>(`${environment.base_url}/notifications`, { params });
  }

  getNotificationById(notificationId: string): Observable<iNotificationResponse> {
    return this.#http.get<iNotificationResponse>(`${environment.base_url}/notifications/${notificationId}`);
  }

  getAllNotificationsByUser(page = 1, limit = 5): Observable<iPaginatedResponse<iNotificationResponse>> {
    const params = new HttpParams().set('page', page.toString()).set('limit', limit.toString());
    return this.#http.get<iPaginatedResponse<iNotificationResponse>>(`${environment.base_url}/notifications/by-user`, { params });
  }

  readNotification(notificationId: string): Observable<unknown> {
    return this.#http.patch<unknown>(`${environment.base_url}/notifications/${notificationId}/read`, {});
  }

  sendNotificationToUsersWithoutFireOccurrence(): Observable<void> {
    return this.#http.post<void>(`${environment.base_url}/notifications/send-reminder`, {});
  }

  getCountUnreadNotificationsByUser(): Observable<number> {
    return this.#http.get<number>(`${environment.base_url}/notifications/unread-count/by-user`);
  }

  updateStatusNotification(notificationId: string, isActive: boolean): Observable<unknown> {
    return this.#http.patch<unknown>(`${environment.base_url}/notifications/${notificationId}/activate`, { isActive });
  }

  deleteNotification(notificationId: string): Observable<unknown> {
    return this.#http.delete<unknown>(`${environment.base_url}/notifications/${notificationId}`);
  }
}
