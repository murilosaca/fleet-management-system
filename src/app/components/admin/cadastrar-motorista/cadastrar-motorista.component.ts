import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router'; // Importa ActivatedRoute para pegar o ID da rota
import { MotoristaService } from '../../../services/motorista.service';
import { ViacepService } from '../../../services/viacep.service';
import { Endereco, ViaCEPResponse, Motorista, MotoristaStatus } from '../../../models';
import { NgxMaskDirective, provideNgxMask } from 'ngx-mask';

@Component({
  selector: 'app-cadastrar-motorista',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgxMaskDirective],
  providers: [provideNgxMask()],
  templateUrl: './cadastrar-motorista.component.html',
  styleUrl: './cadastrar-motorista.component.scss'
})
export class CadastrarMotoristaComponent implements OnInit {
  motoristaForm: FormGroup;
  loadingSubmit: boolean = false;
  successMessage: string = '';
  errorMessage: string = '';
  isEditMode: boolean = false;
  currentMotoristaId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private motoristaService: MotoristaService,
    private viacepService: ViacepService,
    private router: Router,
    private route: ActivatedRoute // Injeta ActivatedRoute
  ) {
    this.motoristaForm = this.fb.group({
      nomeCompleto: ['', Validators.required],
      cpf: ['', [Validators.required, Validators.pattern(/^\d{3}\.\d{3}\.\d{3}-\d{2}$/)]],
      cnh: ['', [Validators.required, Validators.pattern(/^\d{11}$/)]],
      validadeCnh: ['', Validators.required],
      telefone: ['', [Validators.required, Validators.pattern(/^\(\d{2}\)\s?\d{4,5}-\d{4}$/)]], // Aceita com ou sem espaço
      email: ['', [Validators.required, Validators.email]],
      senha: ['', Validators.minLength(6)], // Senha não é obrigatória para edição
      confirmarSenha: [''],
      endereco: this.fb.group({
        cep: ['', [Validators.required, Validators.pattern(/^\d{5}-\d{3}$/)]],
        logradouro: ['', Validators.required],
        numero: ['', Validators.required],
        complemento: [''],
        bairro: ['', Validators.required],
        localidade: ['', Validators.required],
        uf: ['', Validators.required]
      })
    });

    // Validação de senhas que conferem
    this.motoristaForm.get('confirmarSenha')?.setValidators([
      (control) => {
        const senha = this.motoristaForm.get('senha')?.value;
        const confirmarSenha = control.value;
        if (!this.isEditMode || (senha || confirmarSenha)) { // Apenas valida se não for edição OU se senha/confirmar estiver preenchida
          return senha === confirmarSenha ? null : { senhasNaoConferem: true };
        }
        return null;
      }
    ]);
    this.motoristaForm.get('senha')?.valueChanges.subscribe(() => {
      this.motoristaForm.get('confirmarSenha')?.updateValueAndValidity();
    });
    // Se estiver em modo de edição, a senha não é obrigatória.
    // Quando entra na tela de edição, remove os validadores de required da senha.
    this.motoristaForm.get('senha')?.clearValidators();
    this.motoristaForm.get('confirmarSenha')?.clearValidators(); // Remove o required inicial para edição
  }

  ngOnInit(): void {
    // Verifica se há um ID de motorista na rota (modo de edição)
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEditMode = true;
      this.currentMotoristaId = +idParam;
      this.loadMotorista(this.currentMotoristaId);
    } else {
      // No modo de cadastro, a senha e confirmação são obrigatórias
      this.motoristaForm.get('senha')?.setValidators([Validators.required, Validators.minLength(6)]);
      this.motoristaForm.get('confirmarSenha')?.setValidators([Validators.required]);
      this.motoristaForm.get('senha')?.updateValueAndValidity();
      this.motoristaForm.get('confirmarSenha')?.updateValueAndValidity();
    }
  }

  loadMotorista(id: number): void {
    this.motoristaService.getMotoristaById(id).subscribe({
      next: (motorista) => {
        // Preenche o formulário com os dados do motorista para edição
        this.motoristaForm.patchValue({
          nomeCompleto: motorista.nomeCompleto,
          cpf: motorista.cpf,
          cnh: motorista.cnh,
          validadeCnh: motorista.validadeCnh, // 'YYYY-MM-DD'
          telefone: motorista.telefone,
          email: motorista.email,
          endereco: motorista.endereco // Deve preencher os campos do grupo de endereço
        });
        // Campos que podem ser desabilitados na edição
        this.motoristaForm.get('cpf')?.disable(); // CPF geralmente não é editável
        this.motoristaForm.get('email')?.disable(); // Email pode não ser editável
      },
      error: (err) => {
        console.error('Erro ao carregar motorista para edição:', err);
        this.errorMessage = 'Erro ao carregar dados do motorista para edição.';
      }
    });
  }

  onCepChange(): void {
    const cepControl = this.motoristaForm.get('endereco.cep');
    if (cepControl && cepControl.valid && cepControl.value.length === 9) { // 9 chars incluindo o hífen
      const cep = cepControl.value.replace(/\D/g, ''); // Remove a máscara
      this.viacepService.consultarCep(cep).subscribe({
        next: (data: ViaCEPResponse | null) => {
          if (data) {
            const enderecoGroup = this.motoristaForm.get('endereco') as FormGroup;
            enderecoGroup.get('logradouro')?.setValue(data.logradouro);
            enderecoGroup.get('bairro')?.setValue(data.bairro);
            enderecoGroup.get('localidade')?.setValue(data.localidade);
            enderecoGroup.get('uf')?.setValue(data.uf);
            // Focar no campo número após o preenchimento automático
            document.getElementById('numero')?.focus();
          } else {
            this.errorMessage = 'CEP não encontrado ou inválido.';
            this.clearAddressFields();
          }
        },
        error: (err) => {
          console.error('Erro ao consultar ViaCEP:', err);
          this.errorMessage = 'Erro ao consultar CEP. Por favor, tente novamente.';
          this.clearAddressFields();
        }
      });
    } else if (cepControl && cepControl.value.length < 9 && (cepControl.dirty || cepControl.touched)) {
      this.clearAddressFields(); // Limpa se o CEP estiver incompleto/inválido
    }
  }

  clearAddressFields(): void {
    const enderecoGroup = this.motoristaForm.get('endereco') as FormGroup;
    enderecoGroup.get('logradouro')?.setValue('');
    enderecoGroup.get('numero')?.setValue('');
    enderecoGroup.get('complemento')?.setValue('');
    enderecoGroup.get('bairro')?.setValue('');
    enderecoGroup.get('localidade')?.setValue('');
    enderecoGroup.get('uf')?.setValue('');
  }

  onSubmit(): void {
    this.successMessage = '';
    this.errorMessage = '';
    this.loadingSubmit = true;

    // Garante que os campos desabilitados sejam incluídos ao pegar os valores
    const formValue = this.motoristaForm.getRawValue();

    if (this.motoristaForm.valid) {
      const motoristaData: Motorista = {
        id: this.currentMotoristaId || undefined, // ID só existe em edição
        nomeCompleto: formValue.nomeCompleto,
        cpf: formValue.cpf,
        cnh: formValue.cnh,
        validadeCnh: formValue.validadeCnh,
        telefone: formValue.telefone,
        endereco: formValue.endereco,
        email: formValue.email,
        senha: formValue.senha || undefined, // Só envia senha se preenchida
        status: MotoristaStatus.ATIVO // Status inicial para cadastro, ou mantido na edição
      };

      if (this.isEditMode && this.currentMotoristaId) {
        // Lógica de atualização
        this.motoristaService.updateMotorista(this.currentMotoristaId, motoristaData).subscribe({
          next: () => {
            this.successMessage = 'Motorista atualizado com sucesso!';
            this.loadingSubmit = false;
            setTimeout(() => this.router.navigate(['/admin/gerenciar-motoristas']), 2000);
          },
          error: (err) => {
            console.error('Erro ao atualizar motorista:', err);
            this.errorMessage = err.error?.message || 'Erro ao atualizar motorista. Verifique os dados e tente novamente.';
            this.loadingSubmit = false;
          }
        });
      } else {
        // Lógica de cadastro
        this.motoristaService.createMotorista(motoristaData).subscribe({
          next: () => {
            this.successMessage = 'Motorista cadastrado com sucesso!';
            this.motoristaForm.reset(); // Limpa o formulário
            this.clearAddressFields(); // Limpa campos de endereço que não são resetados pelo form.reset()
            this.loadingSubmit = false;
            setTimeout(() => this.router.navigate(['/admin/gerenciar-motoristas']), 2000);
          },
          error: (err) => {
            console.error('Erro ao cadastrar motorista:', err);
            this.errorMessage = err.error?.message || 'Erro ao cadastrar motorista. Verifique os dados e tente novamente.';
            this.loadingSubmit = false;
          }
        });
      }
    } else {
      this.errorMessage = 'Por favor, preencha todos os campos obrigatórios corretamente.';
      this.loadingSubmit = false;
      this.motoristaForm.markAllAsTouched(); // Exibe erros para todos os campos não preenchidos
    }
  }
}