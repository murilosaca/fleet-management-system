import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AgendamentoService } from '../../../services/agendamento.service';
import { MotoristaService } from '../../../services/motorista.service'; // Para filtros
import { Agendamento, AgendamentoStatus, Motorista, Role } from '../../../models';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router'; // Para navegação em Agendar, Abastecer, Manutenção

@Component({
  selector: 'app-dashboard-admin',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './dashboard-admin.component.html',
  styleUrl: './dashboard-admin.component.scss'
})
export class DashboardAdminComponent implements OnInit {
  agendamentos: Agendamento[] = [];
  motoristas: Motorista[] = []; // Para o filtro de motoristas
  agendamentoStatusOptions = Object.values(AgendamentoStatus);
  filterForm: FormGroup;
  loading: boolean = true;
  error: string = '';

  constructor(
    private agendamentoService: AgendamentoService,
    private motoristaService: MotoristaService,
    private fb: FormBuilder,
    private router: Router
  ) {
    this.filterForm = this.fb.group({
      periodoInicio: [''],
      periodoFim: [''],
      motoristaId: [''],
      status: ['']
    });
  }

  visualizarDetalhesGenerico(agendamentoId: number): void {
  // RF007 – Visualizar Detalhes da Viagem
  // Aqui você faria a chamada ao serviço AgendamentoService para buscar os detalhes
  // e depois exibiria em um modal, uma nova página, ou no mínimo um alert para teste.
  console.log(`Ação: Visualizar detalhes do agendamento ID: ${agendamentoId}`);

  // Exemplo de como você faria a chamada ao serviço e exibiria um alert
  this.agendamentoService.getAgendamentoById(agendamentoId).subscribe({
    next: (agendamentoDetalhes) => {
      let detailsText = `Detalhes do Agendamento ID: ${agendamentoDetalhes.id}\n`;
      detailsText += `Veículo: <span class="math-inline">\{agendamentoDetalhes\.veiculo?\.modelo\} \(</span>{agendamentoDetalhes.veiculo?.placa})\n`;
      detailsText += `Motorista: ${agendamentoDetalhes.motorista?.nomeCompleto}\n`;
      detailsText += `Destino: ${agendamentoDetalhes.destino}\n`;
      detailsText += `Status: ${agendamentoDetalhes.status}\n`;
      detailsText += `Saída: ${new Date(agendamentoDetalhes.dataHoraSaida).toLocaleString()}\n`;
      if (agendamentoDetalhes.quilometragemInicial) {
        detailsText += `KM Inicial: ${agendamentoDetalhes.quilometragemInicial} km\n`;
      }
      if (agendamentoDetalhes.dataHoraRetorno) {
        detailsText += `Retorno: ${new Date(agendamentoDetalhes.dataHoraRetorno).toLocaleString()}\n`;
      }
      if (agendamentoDetalhes.quilometragemFinal) {
        detailsText += `KM Final: ${agendamentoDetalhes.quilometragemFinal} km\n`;
      }
      if (agendamentoDetalhes.observacoesInicio) {
        detailsText += `Obs. Início: ${agendamentoDetalhes.observacoesInicio}\n`;
      }
      if (agendamentoDetalhes.observacoesFim) {
        detailsText += `Obs. Fim: ${agendamentoDetalhes.observacoesFim}\n`;
      }
      // Você pode adicionar o histórico de status aqui também, se vier do backend
      if (agendamentoDetalhes.historicoStatus && agendamentoDetalhes.historicoStatus.length > 0) {
        detailsText += '\nHistórico de Status:\n';
        agendamentoDetalhes.historicoStatus.forEach(hist => {
          detailsText += `- ${hist.status} em ${new Date(hist.dataHora).toLocaleString()}\n`;
        });
      }

      alert(detailsText); // Para demonstração
      // Para um projeto real, você abriria um modal ou navegaria
      // this.router.navigate(['/admin/detalhes-agendamento', agendamentoId]);
    },
    error: (err) => {
      console.error('Erro ao buscar detalhes do agendamento:', err);
      alert('Erro ao carregar detalhes do agendamento.');
    }
  });
}

  ngOnInit(): void {
    this.loadMotoristas();
    this.loadAgendamentos();

    // Reagir a mudanças nos filtros
    this.filterForm.valueChanges.subscribe(() => {
      this.loadAgendamentos();
    });
  }

  loadMotoristas(): void {
    this.motoristaService.getAllMotoristas().subscribe({
      next: (data) => {
        this.motoristas = data;
      },
      error: (err) => {
        console.error('Erro ao carregar motoristas para filtro:', err);
      }
    });
  }

  loadAgendamentos(): void {
    this.loading = true;
    this.error = '';
    const filters = this.filterForm.value;

    // Formatar datas para o backend se necessário (ex: 'YYYY-MM-DD')
    const formattedFilters = {
      ...filters,
      periodoInicio: filters.periodoInicio ? new Date(filters.periodoInicio).toISOString() : undefined,
      periodoFim: filters.periodoFim ? new Date(filters.periodoFim).toISOString() : undefined,
    };

    this.agendamentoService.getAllAgendamentos(formattedFilters).subscribe({
      next: (data) => {
        // Ordenar por data/hora de início se não for ordenado pelo backend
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

  // RF009 - Agendar Viagem
  agendarViagem(): void {
    this.router.navigate(['/admin/agendar-viagem']);
  }

  // RF012 - Registrar Abastecimento
  registrarAbastecimento(agendamentoId: number): void {
    // Pode abrir um modal ou navegar para uma tela de registro
    console.log(`Registrar Abastecimento para agendamento ${agendamentoId}`);
    // Ex: this.router.navigate(['/admin/registrar-abastecimento', agendamentoId]);
    alert('Funcionalidade de Registrar Abastecimento ainda não implementada como tela separada.');
  }

  // RF013 - Registrar Manutenção
  registrarManutencao(agendamentoId: number): void {
    // Pode abrir um modal ou navegar para uma tela de registro
    console.log(`Registrar Manutenção para agendamento ${agendamentoId}`);
    // Ex: this.router.navigate(['/admin/registrar-manutencao', agendamentoId]);
    alert('Funcionalidade de Registrar Manutenção ainda não implementada como tela separada.');
  }

  // Função auxiliar para obter o texto do botão
  getActionButtonText(status: AgendamentoStatus): string {
    switch (status) {
      case AgendamentoStatus.PENDENTE: return 'Agendar Viagem'; // RF009
      case AgendamentoStatus.EM_USO: return 'Registrar Abastecimento'; // RF012
      case AgendamentoStatus.FINALIZADO: return 'Registrar Manutenção'; // RF013
      default: return 'Ver Detalhes'; // Para outros status, como AGENDADO, CANCELADO
    }
  }

  // Função auxiliar para obter a ação do botão
  getActionButton(status: AgendamentoStatus): (id: number) => void {
  switch (status) {
    case AgendamentoStatus.PENDENTE: return (id) => this.agendarViagem();
    case AgendamentoStatus.EM_USO: return this.registrarAbastecimento.bind(this);
    case AgendamentoStatus.FINALIZADO: return this.registrarManutencao.bind(this);
    default: return this.visualizarDetalhesGenerico.bind(this); // AQUI ESTÁ A MUDANÇA
  }
}
}

