import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class LocalStorageService {
  clearStorage(): void {
    localStorage.clear();
    sessionStorage.clear();
  }

  private _getItem(key: string): string | null {
    // Verifica se o item está no sessionStorage primeiro
    return sessionStorage.getItem(`${environment.name}_${key}`) || localStorage.getItem(`${environment.name}_${key}`);
  }

  private _addItem(key: string, value: string, useLocalStorage = false): void {
    if (useLocalStorage) {
      localStorage.setItem(`${environment.name}_${key}`, value);
    } else {
      sessionStorage.setItem(`${environment.name}_${key}`, value);
    }
  }

  private _removeItem(key: string): void {
    localStorage.removeItem(`${environment.name}_${key}`);
    sessionStorage.removeItem(`${environment.name}_${key}`);
  }

  addLanguageID(lang: string, useLocalStorage = false): void {
    this._addItem('language_id', lang, useLocalStorage);
  }

  getLanguageID(): string | null {
    return this._getItem('language_id');
  }

  addAuthToken(token: string, useLocalStorage = false): void {
    this._addItem('authToken', token, useLocalStorage);
  }

  removeAuthToken(): void {
    this._removeItem('authToken');
  }

  getAuthToken(): string | null {
    return this._getItem('authToken');
  }

  getRefreshToken(): string | null {
    return this._getItem('refreshToken');
  }

  addRefreshToken(token: string, useLocalStorage = false): void {
    this._addItem('refreshToken', token, useLocalStorage);
  }

  setAuthTokens(token: string, refreshToken: string): void {
    this.addAuthToken(token, true);
    this.addRefreshToken(refreshToken, true);
  }

  addRole(role: string, useLocalStorage = false): void {
    this._addItem('role', role, useLocalStorage);
  }

  getRole(): string | null {
    return this._getItem('role');
  }

  addTheme(theme: string, useLocalStorage = false): void {
    this._addItem('theme', theme, useLocalStorage);
  }

  getTheme(): string | null {
    return this._getItem('theme');
  }

  addSidebar(sidebar: string, useLocalStorage = false): void {
    this._addItem('sidebar', sidebar, useLocalStorage);
  }

  getSidebar(): string | null {
    return this._getItem('sidebar');
  }
}
