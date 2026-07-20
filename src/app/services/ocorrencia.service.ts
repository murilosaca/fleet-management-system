import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Ocorrencia } from '../models'; // Importe o modelo

@Injectable({
  providedIn: 'root'
})
export class OcorrenciaService {
  private API_URL = 'http://localhost:8080/api/ocorrencias'; // Substitua pela URL da sua API de ocorrências

  constructor(private http: HttpClient) { }

  // RF003 - Registrar ocorrência
  createOcorrencia(ocorrenciaData: {
    veiculoId: number; // Ou o objeto Veiculo completo
    motoristaId: number; // Ou o objeto Motorista completo (do motorista logado)
    descricao: string;
  }): Observable<Ocorrencia> {
    return this.http.post<Ocorrencia>(this.API_URL, ocorrenciaData);
  }

  // Administrador: Listar todas as ocorrências
  getAllOcorrencias(): Observable<Ocorrencia[]> {
    return this.http.get<Ocorrencia[]>(this.API_URL);
  }

  // Administrador: Marcar ocorrência como resolvida
  marcarOcorrenciaResolvida(id: number): Observable<any> {
    return this.http.patch<any>(`${this.API_URL}/${id}/resolver`, {});
  }
}