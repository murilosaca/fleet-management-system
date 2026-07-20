import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { VeiculoService } from '../../../services/veiculo.service';
import { OcorrenciaService } from '../../../services/ocorrencia.service';
import { AuthService } from '../../../services/auth.service';
import { Veiculo, User } from '../../../models';

@Component({
  selector: 'app-solicitar-ocorrencia',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './solicitar-ocorrencia.component.html',
  styleUrl: './solicitar-ocorrencia.component.scss'
})
export class SolicitarOcorrenciaComponent implements OnInit {
  ocorrenciaForm: FormGroup;
  veiculos: Veiculo[] = []; // Lista de veículos para o dropdown
  currentUser: User | null = null;
  loadingVehicles: boolean = true;
  loadingSubmit: boolean = false;
  successMessage: string = '';
  errorMessage: string = '';

  constructor(
    private fb: FormBuilder,
    private veiculoService: VeiculoService,
    private ocorrenciaService: OcorrenciaService,
    private authService: AuthService
  ) {
    this.ocorrenciaForm = this.fb.group({
      veiculoId: ['', Validators.required], // ID do veículo selecionado
      descricao: ['', [Validators.required, Validators.minLength(10)]]
    });
  }

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.loadVeiculos();
  }

  loadVeiculos(): void {
    this.loadingVehicles = true;
    // RF003 não especifica quais veículos o motorista pode selecionar para ocorrência.
    // Assumindo que ele pode selecionar qualquer veículo no sistema ou apenas os que ele usou/vai usar.
    // Aqui, vamos pegar todos os veículos que não estão "inativos".
    this.veiculoService.getAllVeiculos().subscribe({
      next: (data) => {
        this.veiculos = data.filter(v => v.status !== 'INATIVO'); // Filtra veículos inativos
        this.loadingVehicles = false;
      },
      error: (err) => {
        console.error('Erro ao carregar veículos para ocorrência:', err);
        this.errorMessage = 'Erro ao carregar a lista de veículos. Tente recarregar a página.';
        this.loadingVehicles = false;
      }
    });
  }

  onSubmit(): void {
    this.successMessage = '';
    this.errorMessage = '';
    this.loadingSubmit = true;

    if (this.ocorrenciaForm.valid && this.currentUser && this.currentUser.id) {
      const selectedVeiculoId = this.ocorrenciaForm.get('veiculoId')?.value;
      const descricao = this.ocorrenciaForm.get('descricao')?.value;

      const novaOcorrencia = {
        veiculoId: selectedVeiculoId,
        motoristaId: this.currentUser.id, // ID do motorista logado
        descricao: descricao
      };

      this.ocorrenciaService.createOcorrencia(novaOcorrencia).subscribe({
        next: () => {
          this.successMessage = 'Ocorrência registrada com sucesso! O administrador será notificado.';
          this.ocorrenciaForm.reset();
          this.loadingSubmit = false;
          // Opcional: Redirecionar ou limpar formulário
        },
        error: (err) => {
          console.error('Erro ao registrar ocorrência:', err);
          this.errorMessage = err.error?.message || 'Erro ao registrar ocorrência. Por favor, tente novamente.';
          this.loadingSubmit = false;
        }
      });
    } else {
      this.errorMessage = 'Por favor, preencha todos os campos obrigatórios e selecione um veículo.';
      this.loadingSubmit = false;
      this.ocorrenciaForm.markAllAsTouched(); // Marca campos para exibir erros
    }
  }
}