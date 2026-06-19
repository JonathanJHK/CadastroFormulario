import { Injectable, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { LocalStorageService } from './local-storage.service';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private themeKey = 'theme';
  #localStorageService = inject(LocalStorageService);
  #document = inject(DOCUMENT);

  /** Aplica o tema armazenado */
  loadTheme() {
    const theme = this.#localStorageService.getTheme() || 'light';
    this.applyTheme(theme as 'light' | 'dark');
  }

  /** Define e armazena o tema */
  setTheme(theme: 'light' | 'dark') {
    this.#localStorageService.addTheme(theme, true); // Armazena no localStorage
    this.applyTheme(theme);
  }

  /** Aplica o tema ao HTML */
  private applyTheme(theme: 'light' | 'dark') {
    // Remove qualquer classe de tema anterior
    this.#document.body.classList.remove('light', 'datta-dark');
    // Adiciona a nova classe de tema
    this.#document.body.classList.add(theme === 'light' ? 'light' : 'datta-dark');
    this.#document.body.setAttribute('data-bs-theme', theme);
  }

  getTheme(): 'light' | 'dark' {
    return this.#localStorageService.getTheme() as 'light' | 'dark';
  }

}
