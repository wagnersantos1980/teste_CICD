import type { FastifyPluginAsync } from "fastify";
import type { ClienteRepository, NovoCliente } from "./domain/cliente.js";

const dataValida = (valor: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const data = new Date(`${valor}T00:00:00.000Z`);
  return !Number.isNaN(data.getTime()) && data.toISOString().slice(0, 10) === valor;
};

export const criarAplicacao = (repositorio: ClienteRepository): FastifyPluginAsync => async (app) => {
  app.get("/health", async (request, reply) => {
    void request;
    try {
      await repositorio.listar();
      return { status: "ok", database: "connected" };
    } catch {
      return reply.code(503).send({ status: "error", database: "unavailable" });
    }
  });
  
  app.get("/sobre", async () =>{ 
    return {
      aplicacao: "Cadastro de Clientes",
      disciplina: "Integracao e Entrega Continua",
      versao: "1.0.1“
    };  
  });

  app.get("/clientes", async () => repositorio.listar());

  app.get<{ Params: { id: string } }>("/clientes/:id", async (request, reply) => {
    const id = Number(request.params.id);
    if (!Number.isInteger(id) || id < 1) return reply.code(400).send({ erro: "ID inválido." });
    const cliente = await repositorio.buscarPorId(id);
    if (!cliente) return reply.code(404).send({ erro: "Cliente não encontrado." });
    return cliente;
  });

  app.post<{ Body: NovoCliente }>("/clientes", async (request, reply) => {
    const corpo: unknown = request.body;
    if (typeof corpo !== "object" || corpo === null) {
      return reply.code(400).send({ erro: "Corpo da requisição inválido." });
    }
    const dados = corpo as Record<string, unknown>;
    const { nome, cpf, data_de_nascimento } = dados;

    if (typeof nome !== "string" || nome.trim().length < 2) {
      return reply.code(400).send({ erro: "Nome deve possuir ao menos 2 caracteres." });
    }
    if (typeof cpf !== "string" || !/^\d{11}$/.test(cpf)) {
      return reply.code(400).send({ erro: "CPF deve conter exatamente 11 dígitos numéricos." });
    }
    if (typeof data_de_nascimento !== "string" || !dataValida(data_de_nascimento)) {
      return reply.code(400).send({ erro: "Data de nascimento inválida. Use AAAA-MM-DD." });
    }
    if (await repositorio.buscarPorCpf(cpf)) {
      return reply.code(409).send({ erro: "CPF já cadastrado." });
    }

    const novo = await repositorio.criar({
      nome: nome.trim(),
      cpf,
      data_de_nascimento
    });
    return reply.code(201).send(novo);
  });

  app.delete<{ Params: { id: string } }>("/clientes/:id", async (request, reply) => {
    const id = Number(request.params.id);
    if (!Number.isInteger(id) || id < 1) return reply.code(400).send({ erro: "ID inválido." });
    const removido = await repositorio.excluir(id);
    if (!removido) return reply.code(404).send({ erro: "Cliente não encontrado." });
    return reply.code(204).send();
  });
};
