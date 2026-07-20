import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { DashboardMotoristaComponent } from './components/motorista/dashboard-motorista/dashboard-motorista.component';
import { DashboardAdminComponent } from './components/admin/dashboard-admin/dashboard-admin.component';
import { AuthGuard } from './guards/auth.guard';
import { Role } from './models'; // Adicione ao seu models/index.ts
import { HistoricoViagensComponent } from './components/motorista/historico-viagens/historico-viagens.component';
import { SolicitarOcorrenciaComponent } from './components/motorista/solicitar-ocorrencia/solicitar-ocorrencia.component';
import { GerenciarVeiculosComponent } from './components/admin/gerenciar-veiculos/gerenciar-veiculos.component';
import { GerenciarMotoristasComponent } from './components/admin/gerenciar-motoristas/gerenciar-motoristas.component';
import { AgendarViagemComponent } from './components/admin/agendar-viagem/agendar-viagem.component';
import { CadastrarVeiculoComponent } from './components/admin/cadastrar-veiculo/cadastrar-veiculo.component';
import { CadastrarMotoristaComponent } from './components/admin/cadastrar-motorista/cadastrar-motorista.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: 'motorista',
    component: DashboardMotoristaComponent, // Componente principal ou um layout para motorista
    //canActivate: [AuthGuard],
    data: { roles: [Role.Motorista] }, // Dados para o guarda de rota
    children: [
      { path: 'dashboard', component: DashboardMotoristaComponent, data: { roles: [Role.Motorista] } }, // RF002
      { path: 'historico-viagens', component: HistoricoViagensComponent, data: { roles: [Role.Motorista] } }, // RF004
      { path: 'solicitar-ocorrencia', component: SolicitarOcorrenciaComponent, data: { roles: [Role.Motorista] } }, // RF003
      // Rotas para detalhes de viagem, iniciar/finalizar, etc.
      // Você pode usar   parâmetros de rota para detalhes: { path: 'viagem/:id', component: DetalhesViagemComponent }
    ]
  },
  {
    path: 'admin',
    component: DashboardAdminComponent, // Componente principal ou um layout para admin
    //canActivate: [AuthGuard],
    data: { roles: [Role.Administrador] }, // Dados para o guarda de rota
    children: [
      { path: 'dashboard', component: DashboardAdminComponent, data: { roles: [Role.Administrador] } }, // RF008
      { path: 'agendar-viagem', component: AgendarViagemComponent, data: { roles: [Role.Administrador] } }, // RF009
      { path: 'cadastrar-veiculo', component: CadastrarVeiculoComponent, data: { roles: [Role.Administrador] } }, // RF010
      { path: 'gerenciar-veiculos', component: GerenciarVeiculosComponent, data: { roles: [Role.Administrador] } }, // RF010
      { path: 'cadastrar-motorista', component: CadastrarMotoristaComponent, data: { roles: [Role.Administrador] } }, // RF011
      { path: 'gerenciar-motoristas', component: GerenciarMotoristasComponent, data: { roles: [Role.Administrador] } }, // RF011
      // Rotas para registrar abastecimento/manutenção (podem ser modais ou páginas separadas)
    ]
  },
  { path: '', redirectTo: '/login', pathMatch: 'full' }, // Rota padrão
  { path: '**', redirectTo: '/login' } // Rota curinga para caminhos não encontrados
];