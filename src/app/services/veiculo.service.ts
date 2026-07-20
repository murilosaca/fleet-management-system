import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Veiculo, VeiculoStatus } from '../models'; // Importe os modelos

@Injectable({
  providedIn: 'root'
})
export class VeiculoService {
  private API_URL = 'http://localhost:8080/api/veiculos'; // Substitua pela URL da sua API de veículos

  constructor(private http: HttpClient) { }

  // RF010 - Listar veículos
  getAllVeiculos(): Observable<Veiculo[]> {
    return this.http.get<Veiculo[]>(this.API_URL);
  }

  // RF010 - Cadastrar novo veículo
  createVeiculo(veiculo: Omit<Veiculo, 'id' | 'status'>): Observable<Veiculo> {
    // O status inicial deve ser DISPONIVEL, o backend deve definir isso
    return this.http.post<Veiculo>(this.API_URL, veiculo);
  }

  // RF010 - Editar veículo
  updateVeiculo(id: number, veiculo: Veiculo): Observable<Veiculo> {
    return this.http.put<Veiculo>(`${this.API_URL}/${id}`, veiculo);
  }

  // RF010 - Inativar/Ativar/Mudar status de veículo
  updateVeiculoStatus(id: number, status: VeiculoStatus): Observable<any> {
    return this.http.patch<any>(`${this.API_URL}/${id}/status`, { status });
  }

  getVeiculoById(id: number): Observable<Veiculo> {
    return this.http.get<Veiculo>(`${this.API_URL}/${id}`);
  }

  // RF012 - Registrar Abastecimento
  registrarAbastecimento(abastecimento: Omit<any, 'id'>): Observable<any> { // O tipo 'any' aqui é temporário
    const API_ABASTECIMENTO_URL = 'http://localhost:8080/api/abastecimentos'; // URL da API de abastecimento
    return this.http.post<any>(API_ABASTECIMENTO_URL, abastecimento);
  }

  // RF013 - Registrar Manutenção
  registrarManutencao(manutencao: Omit<any, 'id'>): Observable<any> { // O tipo 'any' aqui é temporário
    const API_MANUTENCAO_URL = 'http://localhost:8080/api/manutencoes'; // URL da API de manutenção
    return this.http.post<any>(API_MANUTENCAO_URL, manutencao);
  }
}