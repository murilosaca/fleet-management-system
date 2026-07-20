import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Agendamento, AgendamentoStatus } from '../models'; // Importe os modelos

@Injectable({
  providedIn: 'root'
})
export class AgendamentoService {
  private API_URL = 'http://localhost:8080/api/agendamentos'; // Substitua pela URL da sua API de agendamentos

  constructor(private http: HttpClient) { }

  // Motorista: RF002 - Listar agendamentos do motorista logado
  getAgendamentosByMotorista(motoristaId: number): Observable<Agendamento[]> {
    return this.http.get<Agendamento[]>(`${this.API_URL}/motorista/${motoristaId}`);
  }

  // Administrador: RF008 - Listar todos os agendamentos (com filtros)
  getAllAgendamentos(filters?: { periodoInicio?: string, periodoFim?: string, motoristaId?: number, status?: AgendamentoStatus }): Observable<Agendamento[]> {
    let params = {};
    if (filters) {
      params = {
        ...(filters.periodoInicio && { periodoInicio: filters.periodoInicio }),
        ...(filters.periodoFim && { periodoFim: filters.periodoFim }),
        ...(filters.motoristaId && { motoristaId: filters.motoristaId.toString() }), // IDs geralmente vão como string em params
        ...(filters.status && { status: filters.status })
      };
    }
    return this.http.get<Agendamento[]>(`${this.API_URL}`, { params });
  }

  // RF009 - Criar novo agendamento
  createAgendamento(agendamento: Omit<Agendamento, 'id' | 'status' | 'historicoStatus'>): Observable<Agendamento> {
    // O status inicial será AGENDADO, o backend deve definir isso
    return this.http.post<Agendamento>(this.API_URL, agendamento);
  }

  // RF005 - Iniciar viagem
  iniciarViagem(agendamentoId: number, quilometragemInicial: number, observacoes?: string): Observable<Agendamento> {
    const payload = { quilometragemInicial, observacoes };
    return this.http.patch<Agendamento>(`${this.API_URL}/${agendamentoId}/iniciar`, payload);
  }

  // RF006 - Finalizar viagem
  finalizarViagem(agendamentoId: number, quilometragemFinal: number, observacoes?: string): Observable<Agendamento> {
    const payload = { quilometragemFinal, observacoes };
    return this.http.patch<Agendamento>(`${this.API_URL}/${agendamentoId}/finalizar`, payload);
  }

  // RF007 - Visualizar detalhes
  getAgendamentoById(id: number): Observable<Agendamento> {
    return this.http.get<Agendamento>(`${this.API_URL}/${id}`);
  }

  // RF004 - Histórico de viagens do motorista (pode ser uma lista de agendamentos com status 'FINALIZADO')
  getHistoricoViagensMotorista(motoristaId: number): Observable<Agendamento[]> {
    return this.http.get<Agendamento[]>(`${this.API_URL}/historico/motorista/${motoristaId}`);
  }
}