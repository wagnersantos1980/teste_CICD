import "dotenv/config";
import Fastify from "fastify";
import mysql from "mysql2/promise";
import { criarAplicacao } from "./app.js";
import { MySqlClienteRepository } from "./repositories/mysql-cliente-repository.js";

const iniciar = async (): Promise<void> => {
  const pool = mysql.createPool({
    host: process.env.DB_HOST ?? "127.0.0.1",
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER ?? "app",
    password: process.env.DB_PASSWORD ?? "app_dev_password",
    database: process.env.DB_NAME ?? "cadastro_clientes",
    waitForConnections: true,
    connectionLimit: 10,
    dateStrings: true
  });

  const app = Fastify({ logger: true });
  await app.register(criarAplicacao(new MySqlClienteRepository(pool)));

  const porta = Number(process.env.PORT ?? 3000);
  await app.listen({ port: porta, host: "0.0.0.0" });

  const encerrar = async (): Promise<void> => {
    await app.close();
    await pool.end();
  };
  process.on("SIGINT", () => void encerrar());
  process.on("SIGTERM", () => void encerrar());
};

iniciar().catch((erro: unknown) => {
  console.error("Falha ao iniciar a API:", erro);
  process.exit(1);
});