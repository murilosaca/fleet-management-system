import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AgendamentoService } from '../../../services/agendamento.service';
import { AuthService } from '../../../services/auth.service';
import { Agendamento, AgendamentoStatus, User } from '../../../models';
import { Router } from '@angular/router'; // Para navegação em detalhes, iniciar/finalizar

@Component({
  selector: 'app-dashboard-motorista',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard-motorista.component.html',
  styleUrl: './dashboard-motorista.component.scss'
})
export class DashboardMotoristaComponent implements OnInit {
  agendamentos: Agendamento[] = [];
  currentUser: User | null = null;
  loading: boolean = true;
  error: string = '';

  constructor(
    private agendamentoService: AgendamentoService,
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    if (this.currentUser && this.currentUser.id) {
      this.loadAgendamentos(this.currentUser.id);
    } else {
      this.error = 'Usuário não logado ou ID não encontrado.';
      this.loading = false;
    }
  }

  loadAgendamentos(motoristaId: number): void {
    this.loading = true;
    this.error = '';
    this.agendamentoService.getAgendamentosByMotorista(motoristaId).subscribe({
      next: (data) => {
        // Ordenar por data/hora de início
        this.agendamentos = data.sort((a, b) => new Date(a.dataHoraSaida).getTime() - new Date(b.dataHoraSaida).getTime());
        this.loading = false;
      },
      error: (err) => {
        console.error('Erro ao carregar agendamentos:', err);
        this.error = 'Erro ao carregar agendamentos. Tente novamente mais tarde.';
        this.loading = false;
      }
    });
  }

  // RF005 - Iniciar Viagem
  iniciarViagem(agendamentoId: number): void {
    // Implementar modal ou navegação para a tela de iniciar viagem
    // Para simplificar, vamos para uma tela genérica que simula o modal
    this.router.navigate(['/motorista/iniciar-viagem', agendamentoId]);
    // Ou, se fosse um modal: this.dialogService.open(IniciarViagemModalComponent, { data: agendamentoId });
  }

  // RF006 - Finalizar Viagem
  finalizarViagem(agendamentoId: number): void {
    // Implementar modal ou navegação para a tela de finalizar viagem
    this.router.navigate(['/motorista/finalizar-viagem', agendamentoId]);
    // Ou, se fosse um modal: this.dialogService.open(FinalizarViagemModalComponent, { data: agendamentoId });
  }

  // RF007 - Visualizar Detalhes
  visualizarDetalhes(agendamentoId: number): void {
    this.router.navigate(['/motorista/detalhes-viagem', agendamentoId]);
    // Ou, se fosse um modal: this.dialogService.open(DetalhesViagemModalComponent, { data: agendamentoId });
  }

  // Função auxiliar para obter o texto do botão
  getActionButtonText(status: AgendamentoStatus): string {
    switch (status) {
      case AgendamentoStatus.AGENDADO: return 'Iniciar Viagem';
      case AgendamentoStatus.EM_USO: return 'Finalizar Viagem';
      default: return 'Ver Detalhes';
    }
  }

  // Função auxiliar para obter a ação do botão
  getActionButton(status: AgendamentoStatus): (id: number) => void {
    switch (status) {
      case AgendamentoStatus.AGENDADO: return this.iniciarViagem.bind(this);
      case AgendamentoStatus.EM_USO: return this.finalizarViagem.bind(this);
      default: return this.visualizarDetalhes.bind(this);
    }
  }
}