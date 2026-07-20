import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MotoristaService } from '../../../services/motorista.service';
import { Motorista, MotoristaStatus, Role } from '../../../models';
import { RouterModule } from '@angular/router'; // Para link de edição
import { AuthService } from '../../../services/auth.service'; // Para verificar se é o próprio admin

@Component({
  selector: 'app-gerenciar-motoristas',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './gerenciar-motoristas.component.html',
  styleUrl: './gerenciar-motoristas.component.scss'
})
export class GerenciarMotoristasComponent implements OnInit {
  motoristas: Motorista[] = [];
  loading: boolean = true;
  error: string = '';
  successMessage: string = '';
  currentAdminId: number | null = null; // Para RF011 - Não permitir remover a si mesmo

  constructor(
    private motoristaService: MotoristaService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.currentAdminId = this.authService.getCurrentUser()?.id || null;
    this.loadMotoristas();
  }

  loadMotoristas(): void {
    this.loading = true;
    this.error = '';
    this.successMessage = '';
    this.motoristaService.getAllMotoristas().subscribe({
      next: (data) => {
        this.motoristas = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Erro ao carregar motoristas:', err);
        this.error = 'Erro ao carregar lista de motoristas. Tente novamente mais tarde.';
        this.loading = false;
      }
    });
  }

  // RF011 - Editar motorista (Navegar para a tela de cadastro/edição)
  editarMotorista(id: number): void {
    // Implementar navegação para uma tela de edição.
    // Você pode reutilizar 'cadastrar-motorista.component' passando o ID pela rota.
    // Exemplo: this.router.navigate(['/admin/cadastrar-motorista', id]);
    alert(`Funcionalidade de edição para o motorista ID: ${id} ainda não implementada.`);
  }

  // RF011 - Inativar/Ativar motorista
  toggleMotoristaStatus(motorista: Motorista): void {
    // Não permitir inativar a si mesmo se o motorista for um administrador (embora este componente liste "motoristas")
    // Se no futuro admin também for uma entidade aqui e pudesse ser inativado por ele mesmo.
    // De acordo com RF011: "Não é permitido remover a si mesmo, e o sistema deve ter ao menos um administrador ativo."
    // Isso será validado no backend. No frontend, podemos ter uma verificação básica.

    const novoStatus = motorista.status === MotoristaStatus.ATIVO ? MotoristaStatus.INATIVO : MotoristaStatus.ATIVO;
    const confirmMessage = `Tem certeza que deseja ${novoStatus === MotoristaStatus.INATIVO ? 'INATIVAR' : 'ATIVAR'} o motorista ${motorista.nomeCompleto}?`;

    if (confirm(confirmMessage)) {
      this.motoristaService.updateMotoristaStatus(motorista.id!, novoStatus).subscribe({
        next: () => {
          this.successMessage = `Status do motorista ${motorista.nomeCompleto} atualizado para ${novoStatus}.`;
          this.loadMotoristas(); // Recarrega a lista para mostrar o status atualizado
        },
        error: (err) => {
          console.error('Erro ao atualizar status do motorista:', err);
          this.error = err.error?.message || 'Erro ao atualizar status. O administrador não pode ser inativado se for o único ativo ou se for ele mesmo.';
        }
      });
    }
  }

  // Função para verificar se o botão de inativar/ativar deve ser desabilitado
  // Pode ser desabilitado se o usuário for o administrador logado tentando inativar a si mesmo (se ele também fosse listado aqui)
  // Ou se for o único admin ativo (essa lógica é mais complexa e deve ser validada no backend)
  isToggleDisabled(motorista: Motorista): boolean {
    // Considerando que esta tela é para gerenciar "motoristas" apenas, e não administradores,
    // a regra de "não remover a si mesmo" se aplicaria se o motorista fosse também um administrador.
    // Para simplificar aqui, assumimos que esta lista é apenas de 'Motorista' (Role.Motorista).
    // A validação de "único admin ativo" é de responsabilidade do backend.
    return false; // Por enquanto, não desabilita no front, deixando a validação para o backend.
  }

  getStatusClass(status: MotoristaStatus): string {
    return status === MotoristaStatus.ATIVO ? 'status-ativo' : 'status-inativo';
  }
}