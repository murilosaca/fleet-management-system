import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Motorista, MotoristaStatus } from '../models'; // Importe os modelos

@Injectable({
  providedIn: 'root'
})
export class MotoristaService {
  private API_URL = 'http://localhost:8080/api/motoristas'; // Substitua pela URL da sua API de motoristas

  constructor(private http: HttpClient) { }

  // RF011 - Listar motoristas
  getAllMotoristas(): Observable<Motorista[]> {
    return this.http.get<Motorista[]>(this.API_URL);
  }

  // RF011 - Cadastrar novo motorista
  createMotorista(motorista: Omit<Motorista, 'id' | 'status'>): Observable<Motorista> {
    // O status inicial será ATIVO, o backend deve definir isso
    return this.http.post<Motorista>(this.API_URL, motorista);
  }

  // RF011 - Editar motorista
  updateMotorista(id: number, motorista: Motorista): Observable<Motorista> {
    return this.http.put<Motorista>(`${this.API_URL}/${id}`, motorista);
  }

  // RF011 - Inativar/Ativar motorista
  updateMotoristaStatus(id: number, status: MotoristaStatus): Observable<any> {
    return this.http.patch<any>(`${this.API_URL}/${id}/status`, { status });
  }

  getMotoristaById(id: number): Observable<Motorista> {
    return this.http.get<Motorista>(`${this.API_URL}/${id}`);
  }
}