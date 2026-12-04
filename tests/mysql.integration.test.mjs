import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import Fastify from "fastify";
import mysql from "mysql2/promise";
import { criarAplicacao } from "../dist/app.js";

const habilitado = process.env.RUN_MYSQL_INTEGRATION === "true";
const cpfTeste = "99999999999";
const pool = mysql.createPool({
  host: process.env.DB_HOST ?? "127.0.0.1",
  port: Number(process.env.DB_PORT ?? 3306),
  user: process.env.DB_USER ?? "app",
  password: process.env.DB_PASSWORD ?? "app_dev_password",
  database: process.env.DB_NAME ?? "cadastro_clientes",
  dateStrings: true
});
const app = Fastify();

before({ skip: !habilitado }, async () => {
  await pool.execute(`CREATE TABLE IF NOT EXISTS cliente (
    id_cliente BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(120) NOT NULL,
    cpf CHAR(11) NOT NULL UNIQUE,
    data_de_nascimento DATE NOT NULL,
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`);
  await pool.execute("DELETE FROM cliente WHERE cpf = ?", [cpfTeste]);
  await app.register(criarAplicacao({
    async listar() {
      const [rows] = await pool.query("SELECT id_cliente, nome, cpf, DATE_FORMAT(data_de_nascimento, '%Y-%m-%d') AS data_de_nascimento FROM cliente ORDER BY id_cliente");
      return rows;
    },
    async buscarPorId(id) {
      const [rows] = await pool.execute("SELECT id_cliente, nome, cpf, DATE_FORMAT(data_de_nascimento, '%Y-%m-%d') AS data_de_nascimento FROM cliente WHERE id_cliente = ?", [id]);
      return rows[0] ?? null;
    },
    async buscarPorCpf(cpf) {
      const [rows] = await pool.execute("SELECT id_cliente, nome, cpf, DATE_FORMAT(data_de_nascimento, '%Y-%m-%d') AS data_de_nascimento FROM cliente WHERE cpf = ?", [cpf]);
      return rows[0] ?? null;
    },
    async criar(cliente) {
      const [result] = await pool.execute("INSERT INTO cliente (nome, cpf, data_de_nascimento) VALUES (?, ?, ?)", [cliente.nome, cliente.cpf, cliente.data_de_nascimento]);
      return { id_cliente: result.insertId, ...cliente };
    },
    async excluir(id) {
      const [result] = await pool.execute("DELETE FROM cliente WHERE id_cliente = ?", [id]);
      return result.affectedRows > 0;
    }
  }));
});

after({ skip: !habilitado }, async () => {
  await pool.execute("DELETE FROM cliente WHERE cpf = ?", [cpfTeste]);
  await app.close();
  await pool.end();
});

test("integração MySQL: cadastra e consulta cliente via HTTP", { skip: !habilitado }, async () => {
  const cadastro = await app.inject({
    method: "POST",
    url: "/clientes",
    payload: { nome: "Cliente de Integração", cpf: cpfTeste, data_de_nascimento: "1990-10-15" }
  });
  assert.equal(cadastro.statusCode, 201);
  const id = cadastro.json().id_cliente;
  const consulta = await app.inject({ method: "GET", url: `/clientes/${id}` });
  assert.equal(consulta.statusCode, 200);
  assert.equal(consulta.json().cpf, cpfTeste);
});

test("integração MySQL: impede CPF duplicado pela restrição de negócio", { skip: !habilitado }, async () => {
  const resposta = await app.inject({
    method: "POST",
    url: "/clientes",
    payload: { nome: "Cliente Duplicado", cpf: cpfTeste, data_de_nascimento: "1990-10-15" }
  });
  assert.equal(resposta.statusCode, 409);
});
