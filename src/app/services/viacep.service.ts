import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ViaCEPResponse } from '../models'; // Importe o modelo ViaCEPResponse
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ViacepService {
  private VIA_CEP_URL = 'https://viacep.com.br/ws/';

  constructor(private http: HttpClient) { }

  consultarCep(cep: string): Observable<ViaCEPResponse | null> {
    // Remove qualquer caractere não numérico do CEP
    const cleanCep = cep.replace(/\D/g, '');

    if (cleanCep.length !== 8) {
      return new Observable(observer => observer.next(null)); // CEP inválido
    }

    return this.http.get<ViaCEPResponse>(`${this.VIA_CEP_URL}${cleanCep}/json/`).pipe(
      map(response => {
        if (response.erro) { // ViaCEP retorna { "erro": true } para CEPs não encontrados
          return null;
        }
        return response;
      })
    );
  }
}