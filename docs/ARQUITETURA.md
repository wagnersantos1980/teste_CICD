# Arquitetura da solução

## Componentes
- **Cliente HTTP:** navegador, curl ou Postman.
- **API:** Fastify com rotas REST.
- **Domínio:** tipos Cliente, NovoCliente e contrato ClienteRepository.
- **Persistência:** MySqlClienteRepository usando pool mysql2 e consultas parametrizadas.
- **Banco:** MySQL 8.4, tabela cliente com chave primária e CPF único.
- **Qualidade:** ESLint, compilação TypeScript e testes de API via Fastify Inject.
- **CI:** GitHub Actions executa gates em push e pull request.
- **Entrega:** imagem Docker publicada no GHCR após CI verde na branch main.
- **Implantação didática:** Compose staging (porta 3001) e produção simulada (porta 3002).

## Separação de responsabilidades
As rotas HTTP ficam em src/app.ts. O contrato de persistência fica em src/domain/cliente.ts. A implementação SQL fica em src/repositories/mysql-cliente-repository.ts. A inicialização da infraestrutura fica em src/server.ts.

## Critérios de qualidade
- Análise estática sem erros.
- TypeScript compilado.
- Testes automatizados aprovados.
- Imagem publicada somente após sucesso dos gates.
- Tag de imagem vinculada ao SHA do commit.
- Smoke test aprovado no ambiente de homologação.
- Aprovação explícita antes da produção simulada.

## Limites do laboratório
Os testes automatizados usam repositório em memória e validam rotas/contratos. A execução via Docker Compose exercita a conexão com MySQL. Não há testes automatizados end-to-end contra uma instância efêmera de MySQL no workflow. O projeto não implementa autenticação nem é adequado para dados reais.
