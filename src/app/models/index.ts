export interface User {
  id: number;
  email: string;
  nomeCompleto: string;
  perfil: Role; // 'ADMINISTRADOR' | 'MOTORISTA'
  // Adicione outras propriedades se necessário, mas não a senha aqui!
}

export enum Role {
  Administrador = 'ADMINISTRADOR',
  Motorista = 'MOTORISTA'
}

export interface Agendamento {
  id: number;
  veiculo: Veiculo;
  motorista: Motorista;
  dataHoraSaida: string; // ISO string 'YYYY-MM-DDTHH:mm:ss'
  destino: string;
  justificativa: string;
  status: AgendamentoStatus; // AGENDADO, EM_USO, FINALIZADO, PENDENTE, CANCELADO
  quilometragemInicial?: number;
  observacoesInicio?: string;
  dataHoraRetorno?: string;
  quilometragemFinal?: number;
  observacoesFim?: string;
  // Outros campos como histórico de alterações de estado
  historicoStatus?: AgendamentoHistoricoStatus[]; // Para RF007
}

export enum AgendamentoStatus {
  AGENDADO = 'AGENDADO',
  EM_USO = 'EM_USO',
  FINALIZADO = 'FINALIZADO',
  PENDENTE = 'PENDENTE',
  CANCELADO = 'CANCELADO'
}

export interface Veiculo {
  id: number;
  placa: string;
  modelo: string;
  tipo: VeiculoTipo; // CARRO, VAN, CAMINHAO, etc.
  ano: number;
  quilometragemAtual: number;
  status: VeiculoStatus; // DISPONIVEL, INATIVO, EM_MANUTENCAO
  // Outros campos como marca, RENAVAM, chassi
  marca?: string;
  renavam?: string;
  chassi?: string;
}

export enum VeiculoTipo {
  CARRO = 'CARRO',
  VAN = 'VAN',
  CAMINHAO = 'CAMINHAO',
  MOTO = 'MOTO',
  OUTRO = 'OUTRO'
}

export enum VeiculoStatus {
  DISPONIVEL = 'DISPONIVEL',
  INATIVO = 'INATIVO',
  EM_MANUTENCAO = 'EM_MANUTENCAO'
}

export interface Motorista {
  id?: number; // Opcional para novos cadastros
  nomeCompleto: string;
  cpf: string;
  cnh: string;
  validadeCnh: string; // Formato 'YYYY-MM-DD'
  telefone: string;
  endereco: Endereco;
  email: string;
  senha?: string; // Opcional para edição, obrigatório para cadastro
  status: MotoristaStatus; // ATIVO, INATIVO
}

export enum MotoristaStatus {
  ATIVO = 'ATIVO',
  INATIVO = 'INATIVO'
}

export interface Endereco {
  cep: string;
  logradouro: string;
  numero: string;
  complemento?: string;
  bairro: string;
  localidade: string; // 'Cidade' na ViaCEP é 'localidade'
  uf: string; // 'Estado' na ViaCEP é 'uf'
}

export interface ViaCEPResponse {
  cep: string;
  logradouro: string;
  complemento: string;
  bairro: string;
  localidade: string;
  uf: string;
  ibge: string;
  gia: string;
  ddd: string;
  siafi: string;
  erro?: boolean; // ViaCEP retorna 'true' se o CEP não for encontrado
}

export interface Ocorrencia {
  id?: number;
  veiculo: Veiculo; // <-- Espera um objeto 'Veiculo'
  motorista: Motorista; // <-- Espera um objeto 'Motorista'
  descricao: string;
  dataOcorrencia: string;
  resolvida: boolean;
}

export interface Abastecimento {
  id?: number;
  veiculo: Veiculo;
  data: string; // ISO string 'YYYY-MM-DDTHH:mm:ss'
  tipoCombustivel: TipoCombustivel;
  valor: number;
  quilometragem: number;
  motoristaResponsavel: Motorista; // Quem abasteceu
}

export enum TipoCombustivel {
  GASOLINA = 'GASOLINA',
  ETANOL = 'ETANOL',
  DIESEL = 'DIESEL',
  ELETRICO = 'ELETRICO', // Exemplo
  GNV = 'GNV'
}

export interface Manutencao {
  id?: number;
  veiculo: Veiculo;
  data: string; // ISO string 'YYYY-MM-DDTHH:mm:ss'
  tipo: TipoManutencao;
  descricao: string;
  valor: number;
  quilometragemAtual: number;
}

export enum TipoManutencao {
  PREVENTIVA = 'PREVENTIVA',
  CORRETIVA = 'CORRETIVA'
}

export interface AgendamentoHistoricoStatus {
  status: AgendamentoStatus;
  dataHora: string;
  observacoes?: string;
}

// Para Login
export interface LoginRequest {
  email: string;
  senha: string;
}

export interface LoginResponse {
  token: string;
  perfil: Role;
  nomeCompleto: string;
  id: number;
  // Outras informações do usuário logado
}