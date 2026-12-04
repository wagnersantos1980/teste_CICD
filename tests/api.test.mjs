import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import Fastify from "fastify";
import { criarAplicacao } from "../dist/app.js";

class RepositorioEmMemoria {
  clientes = [];
  proximoId = 1;
  async listar() { return this.clientes; }
  async buscarPorId(id) { return this.clientes.find((c) => c.id_cliente === id) ?? null; }
  async buscarPorCpf(cpf) { return this.clientes.find((c) => c.cpf === cpf) ?? null; }
  async criar(dados) {
    const cliente = { id_cliente: this.proximoId++, ...dados };
    this.clientes.push(cliente);
    return cliente;
  }
  async excluir(id) {
    const indice = this.clientes.findIndex((c) => c.id_cliente === id);
    if (indice < 0) return false;
    this.clientes.splice(indice, 1);
    return true;
  }
}

const repositorio = new RepositorioEmMemoria();
const app = Fastify();
before(async () => app.register(criarAplicacao(repositorio)));
after(async () => app.close());

test("GET /health informa disponibilidade", async () => {
  const resposta = await app.inject({ method: "GET", url: "/health" });
  assert.equal(resposta.statusCode, 200);
  assert.equal(resposta.json().status, "ok");
});

test("POST /clientes cadastra e retorna HTTP 201", async () => {
  const resposta = await app.inject({
    method: "POST", url: "/clientes",
    payload: { nome: "Ana Souza", cpf: "12345678901", data_de_nascimento: "1995-04-20" }
  });
  assert.equal(resposta.statusCode, 201);
  assert.equal(resposta.json().id_cliente, 1);
});

test("POST /clientes rejeita CPF inválido", async () => {
  const resposta = await app.inject({
    method: "POST", url: "/clientes",
    payload: { nome: "Bruno Silva", cpf: "123", data_de_nascimento: "1990-01-01" }
  });
  assert.equal(resposta.statusCode, 400);
});

test("POST /clientes impede CPF duplicado", async () => {
  const resposta = await app.inject({
    method: "POST", url: "/clientes",
    payload: { nome: "Ana Souza", cpf: "12345678901", data_de_nascimento: "1995-04-20" }
  });
  assert.equal(resposta.statusCode, 409);
});

test("GET /clientes lista registros", async () => {
  const resposta = await app.inject({ method: "GET", url: "/clientes" });
  assert.equal(resposta.statusCode, 200);
  assert.equal(resposta.json().length, 1);
});

test("GET /clientes/:id retorna cliente cadastrado", async () => {
  const resposta = await app.inject({ method: "GET", url: "/clientes/1" });
  assert.equal(resposta.statusCode, 200);
  assert.equal(resposta.json().nome, "Ana Souza");
});

test("DELETE /clientes/:id remove cliente", async () => {
  const resposta = await app.inject({ method: "DELETE", url: "/clientes/1" });
  assert.equal(resposta.statusCode, 204);
});

test("GET /clientes/:id retorna 404 para registro inexistente", async () => {
  const resposta = await app.inject({ method: "GET", url: "/clientes/1" });
  assert.equal(resposta.statusCode, 404);
});
