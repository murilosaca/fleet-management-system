import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AgendamentoService } from '../../../services/agendamento.service';
import { AuthService } from '../../../services/auth.service';
import { Agendamento, User } from '../../../models';

@Component({
  selector: 'app-historico-viagens',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './historico-viagens.component.html',
  styleUrl: './historico-viagens.component.scss'
})
export class HistoricoViagensComponent implements OnInit {
  historicoViagens: Agendamento[] = [];
  currentUser: User | null = null;
  loading: boolean = true;
  error: string = '';

  constructor(
    private agendamentoService: AgendamentoService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    if (this.currentUser && this.currentUser.id) {
      this.loadHistoricoViagens(this.currentUser.id);
    } else {
      this.error = 'Usuário não logado ou ID não encontrado.';
      this.loading = false;
    }
  }

  loadHistoricoViagens(motoristaId: number): void {
    this.loading = true;
    this.error = '';
    this.agendamentoService.getHistoricoViagensMotorista(motoristaId).subscribe({
      next: (data) => {
        // Assume que o serviço já filtra por status 'FINALIZADO'
        this.historicoViagens = data.sort((a, b) => new Date(b.dataHoraRetorno || b.dataHoraSaida).getTime() - new Date(a.dataHoraRetorno || a.dataHoraSaida).getTime());
        this.loading = false;
      },
      error: (err) => {
        console.error('Erro ao carregar histórico de viagens:', err);
        this.error = 'Erro ao carregar histórico de viagens. Tente novamente mais tarde.';
        this.loading = false;
      }
    });
  }
}