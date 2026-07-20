import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { LoginRequest } from '../../models'; // Importe o modelo

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  loginForm: FormGroup;
  errorMessage: string = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      senha: ['', Validators.required]
    });
  }

  onSubmit(): void {
    this.errorMessage = ''; // Limpa mensagens de erro anteriores
    if (this.loginForm.valid) {
      const credentials: LoginRequest = this.loginForm.value;
      this.authService.login(credentials).subscribe({
        next: (response) => {
          // O redirecionamento é tratado pelo AuthService
          console.log('Login bem-sucedido!', response);
        },
        error: (error) => {
          console.error('Erro ao fazer login:', error);
          if (error.status === 401) {
            this.errorMessage = 'E-mail ou senha inválidos. Por favor, tente novamente.';
          } else {
            this.errorMessage = 'Ocorreu um erro ao tentar fazer login. Tente novamente mais tarde.';
          }
        }
      });
    } else {
      this.errorMessage = 'Por favor, preencha todos os campos obrigatórios corretamente.';
    }
  }
}