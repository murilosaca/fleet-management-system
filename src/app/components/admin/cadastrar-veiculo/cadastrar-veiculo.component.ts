import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { VeiculoService } from '../../../services/veiculo.service';
import { Veiculo, VeiculoTipo, VeiculoStatus } from '../../../models';
import { NgxMaskDirective, provideNgxMask } from 'ngx-mask'; // Para máscaras

@Component({
  selector: 'app-cadastrar-veiculo',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgxMaskDirective],
  providers: [provideNgxMask()],
  templateUrl: './cadastrar-veiculo.component.html',
  styleUrl: './cadastrar-veiculo.component.scss'
})
export class CadastrarVeiculoComponent implements OnInit {
  veiculoForm: FormGroup;
  veiculoTipos = Object.values(VeiculoTipo); // Para o dropdown de tipos
  loadingSubmit: boolean = false;
  successMessage: string = '';
  errorMessage: string = '';
  isEditMode: boolean = false;
  currentVeiculoId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private veiculoService: VeiculoService,
    private router: Router
  ) {
    this.veiculoForm = this.fb.group({
      placa: ['', [Validators.required, Validators.pattern(/^[A-Z]{3}\d{4}$|^[A-Z]{3}\d[A-Z]\d{2}$/i)]], // Padrão Mercosul e antigo
      marca: ['', Validators.required],
      modelo: ['', Validators.required],
      tipo: ['', Validators.required],
      ano: ['', [Validators.required, Validators.min(1900), Validators.max(new Date().getFullYear() + 1)]],
      quilometragemAtual: ['', [Validators.required, Validators.min(0)]],
      renavam: ['', [Validators.pattern(/^\d{11}$/)]], // Opcional, 11 dígitos
      chassi: ['', [Validators.pattern(/^[A-HJ-NPR-Z0-9]{17}$/i)]], // Opcional, 17 dígitos
      // Status será definido pelo backend na criação (DISPONIVEL)
    });
  }

  ngOnInit(): void {
    // Se a tela for usada para edição, o ID viria da rota
    // const veiculoId = this.route.snapshot.paramMap.get('id');
    // if (veiculoId) {
    //   this.isEditMode = true;
    //   this.currentVeiculoId = +veiculoId;
    //   this.loadVeiculo(this.currentVeiculoId);
    // }
  }

  loadVeiculo(id: number): void {
    this.veiculoService.getVeiculoById(id).subscribe({
      next: (veiculo) => {
        // Preencher o formulário para edição
        this.veiculoForm.patchValue({
          placa: veiculo.placa,
          marca: veiculo.marca,
          modelo: veiculo.modelo,
          tipo: veiculo.tipo,
          ano: veiculo.ano,
          quilometragemAtual: veiculo.quilometragemAtual,
          renavam: veiculo.renavam,
          chassi: veiculo.chassi
        });
        // Desabilitar campo de placa em modo de edição, se ela for imutável
        this.veiculoForm.get('placa')?.disable();
      },
      error: (err) => {
        console.error('Erro ao carregar veículo para edição:', err);
        this.errorMessage = 'Erro ao carregar dados do veículo.';
      }
    });
  }

  onSubmit(): void {
    this.successMessage = '';
    this.errorMessage = '';
    this.loadingSubmit = true;

    if (this.veiculoForm.valid) {
      const formValue = this.veiculoForm.getRawValue(); // Usa getRawValue para pegar valores de campos desabilitados

      const veiculoData: Omit<Veiculo, 'id' | 'status'> = {
        placa: formValue.placa.toUpperCase(), // Placa geralmente em maiúsculas
        marca: formValue.marca,
        modelo: formValue.modelo,
        tipo: formValue.tipo,
        ano: formValue.ano,
        quilometragemAtual: formValue.quilometragemAtual,
        renavam: formValue.renavam || null, // Garante null se vazio
        chassi: formValue.chassi || null, // Garante null se vazio
      };

      if (this.isEditMode && this.currentVeiculoId) {
        // Lógica de atualização
        this.veiculoService.updateVeiculo(this.currentVeiculoId, { ...veiculoData, id: this.currentVeiculoId, status: this.veiculoForm.value.status // Status pode ser editável na edição
        }).subscribe({
          next: () => {
            this.successMessage = 'Veículo atualizado com sucesso!';
            this.loadingSubmit = false;
            setTimeout(() => this.router.navigate(['/admin/gerenciar-veiculos']), 2000);
          },
          error: (err) => {
            console.error('Erro ao atualizar veículo:', err);
            this.errorMessage = err.error?.message || 'Erro ao atualizar veículo. Tente novamente.';
            this.loadingSubmit = false;
          }
        });
      } else {
        // Lógica de cadastro
        this.veiculoService.createVeiculo(veiculoData).subscribe({
          next: () => {
            this.successMessage = 'Veículo cadastrado com sucesso!';
            this.veiculoForm.reset();
            this.loadingSubmit = false;
            setTimeout(() => this.router.navigate(['/admin/gerenciar-veiculos']), 2000);
          },
          error: (err) => {
            console.error('Erro ao cadastrar veículo:', err);
            this.errorMessage = err.error?.message || 'Erro ao cadastrar veículo. Verifique os dados e tente novamente.';
            this.loadingSubmit = false;
          }
        });
      }
    } else {
      this.errorMessage = 'Por favor, preencha todos os campos obrigatórios corretamente.';
      this.loadingSubmit = false;
      this.veiculoForm.markAllAsTouched();
    }
  }
}