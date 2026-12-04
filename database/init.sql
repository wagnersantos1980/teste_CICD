CREATE DATABASE IF NOT EXISTS cadastro_clientes CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE cadastro_clientes;

CREATE TABLE IF NOT EXISTS cliente (
  id_cliente BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  nome VARCHAR(120) NOT NULL,
  cpf CHAR(11) NOT NULL,
  data_de_nascimento DATE NOT NULL,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_cliente),
  CONSTRAINT uk_cliente_cpf UNIQUE (cpf)
);
