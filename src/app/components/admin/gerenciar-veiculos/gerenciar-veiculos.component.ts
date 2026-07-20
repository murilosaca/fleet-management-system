import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { VeiculoService } from '../../../services/veiculo.service';
import { Veiculo, VeiculoStatus } from '../../../models';
import { RouterModule } from '@angular/router'; // Para o botão "Novo Veículo"

@Component({
  selector: 'app-gerenciar-veiculos',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './gerenciar-veiculos.component.html',
  styleUrl: './gerenciar-veiculos.component.scss'
})
export class GerenciarVeiculosComponent implements OnInit {
  veiculos: Veiculo[] = [];
  loading: boolean = true;
  error: string = '';
  successMessage: string = '';

  constructor(private veiculoService: VeiculoService) { }

  ngOnInit(): void {
    this.loadVeiculos();
  }

  loadVeiculos(): void {
    this.loading = true;
    this.error = '';
    this.successMessage = '';
    this.veiculoService.getAllVeiculos().subscribe({
      next: (data) => {
        this.veiculos = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Erro ao carregar veículos:', err);
        this.error = 'Não foi possível carregar a lista de veículos. Tente novamente mais tarde.';
        this.loading = false;
      }
    });
  }

  // RF010 - Editar veículo (Navegar para a tela de cadastro/edição)
  editarVeiculo(id: number): void {
    // Implementar navegação para a tela de edição, passando o ID do veículo.
    // Ex: this.router.navigate(['/admin/cadastrar-veiculo', id]);
    alert(`Ação: Navegar para edição do veículo ID: ${id}`);
  }

  // RF010 - Inativar/Ativar/Mudar Status do Veículo
  toggleVeiculoStatus(veiculo: Veiculo): void {
    let novoStatus: VeiculoStatus;
    let confirmMessage: string;

    // Lógica para alternar entre Disponível e Inativo
    if (veiculo.status === VeiculoStatus.DISPONIVEL) {
      novoStatus = VeiculoStatus.INATIVO;
      confirmMessage = `Tem certeza que deseja INATIVAR o veículo ${veiculo.modelo} (${veiculo.placa})?`;
    } else if (veiculo.status === VeiculoStatus.INATIVO) {
      novoStatus = VeiculoStatus.DISPONIVEL;
      confirmMessage = `Tem certeza que deseja ATIVAR o veículo ${veiculo.modelo} (${veiculo.placa})?`;
    } else {
      // Para status como "EM_MANUTENCAO", o botão pode não ser exibido ou ter uma ação diferente
      alert(`O veículo está com status "${veiculo.status}". Ações de ativar/inativar não se aplicam diretamente.`);
      return;
    }

    if (confirm(confirmMessage)) {
      this.veiculoService.updateVeiculoStatus(veiculo.id!, novoStatus).subscribe({
        next: () => {
          this.successMessage = `Status do veículo "${veiculo.placa}" atualizado para ${novoStatus}.`;
          this.loadVeiculos(); // Recarrega a lista para refletir a mudança
        },
        error: (err) => {
          console.error('Erro ao atualizar status do veículo:', err);
          this.error = err.error?.message || 'Erro ao atualizar status do veículo. Tente novamente.';
        }
      });
    }
  }

  // Função auxiliar para obter a classe CSS do status
  getStatusClass(status: VeiculoStatus): string {
    switch (status) {
      case VeiculoStatus.DISPONIVEL: return 'status-disponivel';
      case VeiculoStatus.INATIVO: return 'status-inativo';
      case VeiculoStatus.EM_MANUTENCAO: return 'status-em-manutencao';
      default: return '';
    }
  }

  // Função para obter o texto do botão de toggle de status
  getToggleButtonText(status: VeiculoStatus): string {
    return status === VeiculoStatus.DISPONIVEL ? 'Inativar' : 'Ativar';
  }

  // Função para desabilitar o botão de toggle de status se o veículo estiver em manutenção
  isToggleButtonDisabled(status: VeiculoStatus): boolean {
    return status === VeiculoStatus.EM_MANUTENCAO;
  }
}