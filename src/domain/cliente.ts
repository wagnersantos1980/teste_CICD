export type Cliente = {
  id_cliente: number;
  nome: string;
  cpf: string;
  data_de_nascimento: string;
};

export type NovoCliente = Omit<Cliente, "id_cliente">;

export interface ClienteRepository {
  listar(): Promise<Cliente[]>;
  buscarPorId(id: number): Promise<Cliente | null>;
  buscarPorCpf(cpf: string): Promise<Cliente | null>;
  criar(cliente: NovoCliente): Promise<Cliente>;
  excluir(id: number): Promise<boolean>;
}
