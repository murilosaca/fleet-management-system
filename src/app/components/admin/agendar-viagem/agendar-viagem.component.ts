import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AgendamentoService } from '../../../services/agendamento.service';
import { VeiculoService } from '../../../services/veiculo.service';
import { MotoristaService } from '../../../services/motorista.service';
import { Veiculo, Motorista, AgendamentoStatus } from '../../../models';

@Component({
  selector: 'app-agendar-viagem',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './agendar-viagem.component.html',
  styleUrl: './agendar-viagem.component.scss'
})
export class AgendarViagemComponent implements OnInit {
  agendamentoForm: FormGroup;
  veiculos: Veiculo[] = [];
  motoristas: Motorista[] = [];
  loading: boolean = true;
  loadingSubmit: boolean = false;
  successMessage: string = '';
  errorMessage: string = '';

  constructor(
    private fb: FormBuilder,
    private agendamentoService: AgendamentoService,
    private veiculoService: VeiculoService,
    private motoristaService: MotoristaService,
    private router: Router
  ) {
    this.agendamentoForm = this.fb.group({
      veiculoId: ['', Validators.required],
      motoristaId: ['', Validators.required],
      dataHoraSaida: ['', Validators.required],
      destino: ['', Validators.required],
      justificativa: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    Promise.all([
      this.veiculoService.getAllVeiculos().toPromise(),
      this.motoristaService.getAllMotoristas().toPromise()
    ]).then(([veiculosData, motoristasData]) => {
      this.veiculos = veiculosData?.filter(v => v.status === 'DISPONIVEL') || []; // Apenas veículos disponíveis
      this.motoristas = motoristasData?.filter(m => m.status === 'ATIVO') || []; // Apenas motoristas ativos
      this.loading = false;
    }).catch(err => {
      console.error('Erro ao carregar dados:', err);
      this.errorMessage = 'Erro ao carregar veículos ou motoristas. Tente novamente.';
      this.loading = false;
    });
  }

  onSubmit(): void {
    this.successMessage = '';
    this.errorMessage = '';
    this.loadingSubmit = true;

    if (this.agendamentoForm.valid) {
      const formValue = this.agendamentoForm.value;

      // Buscar os objetos completos de Veiculo e Motorista pelo ID para enviar ao backend
      const selectedVeiculo = this.veiculos.find(v => v.id === +formValue.veiculoId);
      const selectedMotorista = this.motoristas.find(m => m.id === +formValue.motoristaId);

      if (!selectedVeiculo || !selectedMotorista) {
        this.errorMessage = 'Veículo ou motorista selecionado inválido.';
        this.loadingSubmit = false;
        return;
      }

      // Converte a data e hora para o formato ISO string exigido pelo backend
      // O input type="datetime-local" já retorna um formato que geralmente é aceito ou fácil de converter
      const dataHoraSaidaISO = new Date(formValue.dataHoraSaida).toISOString();

      const novoAgendamento = {
        veiculo: selectedVeiculo, // Ou apenas { id: selectedVeiculo.id } dependendo do seu DTO no backend
        motorista: selectedMotorista, // Ou apenas { id: selectedMotorista.id }
        dataHoraSaida: dataHoraSaidaISO,
        destino: formValue.destino,
        justificativa: formValue.justificativa,
        // O status deve ser AGENDADO e definido pelo backend na criação
      };

      this.agendamentoService.createAgendamento(novoAgendamento).subscribe({
        next: () => {
          this.successMessage = 'Agendamento criado com sucesso!';
          this.agendamentoForm.reset();
          this.loadingSubmit = false;
          // Opcional: Redirecionar para o dashboard do administrador ou recarregar agendamentos
          setTimeout(() => this.router.navigate(['/admin/dashboard']), 2000);
        },
        error: (err) => {
          console.error('Erro ao agendar viagem:', err);
          this.errorMessage = 'Erro ao agendar viagem. Verifique os dados e tente novamente.';
          this.loadingSubmit = false;
        }
      });
    } else {
      this.errorMessage = 'Por favor, preencha todos os campos obrigatórios.';
      this.loadingSubmit = false;
      this.agendamentoForm.markAllAsTouched(); // Marca todos os campos como tocados para exibir erros
    }
  }
}