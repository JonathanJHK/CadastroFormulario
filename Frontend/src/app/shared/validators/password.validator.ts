import { AbstractControl, ValidationErrors } from '@angular/forms';

export function passwordValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  if (!value) return null;

  const hasUpperCase = /[A-Z]/.test(value);
  const hasLowerCase = /[a-z]/.test(value);
  const hasNumber = /\d/.test(value);
  const hasMinLength = value.length >= 6;

  if (hasUpperCase && hasLowerCase && hasNumber && hasMinLength) {
    return null; // Validação passou
  } else {
    return { weakPassword: true }; // Retorna erro se a senha for fraca
  }
}
