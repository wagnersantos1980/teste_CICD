# Aula prática — Pipelines de CI/CD: Cadastro de Clientes

Repositório-base para a disciplina **Integração e Entrega Contínua**, Curso Superior de Tecnologia em Desenvolvimento de Software Multiplataforma — FATEC Jacareí.

> Laboratório educacional. Não utilize dados pessoais reais, senhas reais ou este projeto diretamente em produção.

## 1. Objetivo da prática

Implementar uma API REST, executar testes automatizados, aplicar critérios de qualidade, construir uma imagem Docker, publicar a imagem no GitHub Container Registry (GHCR) e promover uma mesma versão entre ambientes de homologação (staging) e produção simulada.

## 2. Tecnologias

- Node.js 22, TypeScript e Fastify
- MySQL 8.4
- Test runner nativo do Node.js (`node:test`) e Fastify Inject
- ESLint
- Docker e Docker Compose
- GitHub Actions e GitHub Container Registry (GHCR)
- Portainer CE (opcional, para a etapa de promoção visual)

## 3. Arquitetura

```text
Aluno → Git push / Pull Request
          ↓
   GitHub Actions (CI)
   ├── ESLint
   ├── TypeScript build
   └── testes automatizados
          ↓ somente se aprovado, push na main
       GHCR (imagem :SHA)
          ↓ promoção controlada pelo professor
       Staging :3001
          ↓ smoke test / aprovação
       Produção simulada :3002
```

O workflow publica imagem apenas após o job de qualidade passar e apenas em push para `main`. A tag SHA identifica imutavelmente o commit. A tag `latest` é auxiliar; para promoção, prefira sempre a tag SHA.

## 4. Pré-requisitos

- Git e conta GitHub
- Node.js 22 ou superior
- Docker Desktop com Linux containers e Compose v2
- VS Code (recomendado)
- Conta GitHub com acesso ao repositório

## 5. Executar localmente com Docker Compose

Na raiz do projeto:

```bash
docker compose up --build -d
docker compose ps
```

Aguarde os serviços ficarem saudáveis. A API estará em `http://localhost:3000`.

Verifique:
```bash
curl http://localhost:3000/health
curl http://localhost:3000/clientes
```

No PowerShell:
```powershell
Invoke-RestMethod http://localhost:3000/health
Invoke-RestMethod http://localhost:3000/clientes
```

Para encerrar:
```bash
docker compose down
```

Para apagar também os dados do banco (ação destrutiva):
```bash
docker compose down -v
```

## 6. Executar sem Docker

1. Instale Node.js 22.
2. Copie `.env.example` para `.env`.
3. Tenha um MySQL 8.4 acessível e execute `database/init.sql`.
4. Ajuste as variáveis de conexão no `.env`.
5. Execute:

```bash
npm install
npm run dev
```

Para validar o código:
```bash
npm run lint
npm run build
npm test
```

Os testes de API utilizam um repositório em memória para validar as rotas de forma rápida. O arquivo `tests/mysql.integration.test.mjs` executa testes de integração contra um MySQL real quando `RUN_MYSQL_INTEGRATION=true`; o workflow CI inicia um serviço MySQL e executa também esses testes.

## 7. API REST

| Método | Rota | Objetivo | Sucesso |
|---|---|---|---|
| GET | /health | Verificar API e conexão com banco | 200 |
| GET | /clientes | Listar clientes | 200 |
| GET | /clientes/:id | Consultar cliente | 200 |
| POST | /clientes | Cadastrar cliente | 201 |
| DELETE | /clientes/:id | Excluir cliente | 204 |

Exemplo de cadastro:
```bash
curl -X POST http://localhost:3000/clientes \
  -H "Content-Type: application/json" \
  -d '{"nome":"Ana Souza","cpf":"12345678901","data_de_nascimento":"1995-04-20"}'
```

Validações: nome com pelo menos dois caracteres, CPF com 11 dígitos numéricos, data existente no formato ISO AAAA-MM-DD e CPF único. A validação do CPF é sintática, não verifica dígitos verificadores. O endpoint não implementa autenticação/autorização.

## 8. Pipeline e critérios de qualidade

O arquivo `.github/workflows/ci.yml` executa:
1. Checkout do código.
2. Configuração do Node.js 22.
3. Instalação das dependências.
4. ESLint.
5. Compilação TypeScript.
6. Testes automatizados.
7. Se tudo passar e o evento for push para `main`, construção e publicação no GHCR.

Um pull request executa apenas os gates de qualidade. Uma falha interrompe o job e impede a publicação.

## 9. Habilitar o GHCR e localizar a imagem

O workflow utiliza o `GITHUB_TOKEN` automaticamente, com permissão `packages: write`; não é necessário criar PAT para publicar. Na primeira execução, confira a aba **Actions**. Depois, em **Packages** no perfil/organização, localize a imagem.

O nome será semelhante a (a tag SHA gerada pelo workflow tem o prefixo `sha-`):
```text
ghcr.io/USUARIO/aula_cicd:sha-SHA_COMPLETO
```

Se o pacote ficar privado, a máquina de implantação precisa autenticar-se no GHCR antes de baixar a imagem. Crie um **PAT classic** com apenas `read:packages`, confirme que a conta tem permissão de leitura no pacote e execute `docker login ghcr.io --username SEU_USUARIO_GITHUB` no host; informe o token quando o Docker solicitar a senha. Depois valide com `docker pull ghcr.io/USUARIO/aula_cicd:sha-SHA_COMPLETO`. Não coloque o token no Compose, `.env`, scripts versionados ou em variáveis dos containers. Em Docker Desktop, use o armazenamento seguro de credenciais do sistema; em servidores, configure um credential helper/store. O `GITHUB_TOKEN` do workflow serve para a publicação e não deve ser reutilizado no host. Consulte [`docs/ACESSO_GHCR_DEPLOY.md`](docs/ACESSO_GHCR_DEPLOY.md) para o procedimento completo em Windows/Linux e os comandos de implantação.

## 10. Promoção controlada para staging e produção simulada

Os arquivos `deploy/compose.staging.yml` e `deploy/compose.production.yml` criam ambientes isolados logicamente, com bancos/volumes distintos e portas 3001 e 3002. Ambos devem usar exatamente a mesma tag SHA da imagem aprovada.

No PowerShell, defina variáveis de ambiente antes de executar Compose:

```powershell
$env:IMAGE="ghcr.io/USUARIO/aula_cicd:SHA_COMPLETO"
$env:STAGING_DB_PASSWORD="senha-didatica-forte"
$env:STAGING_MYSQL_ROOT_PASSWORD="outra-senha-didatica"
docker compose -f deploy/compose.staging.yml up -d
Invoke-RestMethod http://localhost:3001/health
```

Após o smoke test e a aprovação do professor:
```powershell
$env:PROD_DB_PASSWORD="senha-producao-simulada"
$env:PROD_MYSQL_ROOT_PASSWORD="outra-senha-producao"
docker compose -f deploy/compose.production.yml up -d
Invoke-RestMethod http://localhost:3002/health
```

Para encerrar cada ambiente:
```powershell
docker compose -f deploy/compose.staging.yml down
docker compose -f deploy/compose.production.yml down
```

**Portainer CE:** é possível criar duas Stacks apontando para os arquivos Compose. Nesta proposta, a promoção é manual no Portainer CE; não se presume disponibilidade de Stack Webhooks/recursos de Continuous Deployment da edição Business. Staging e produção são ambientes simulados no mesmo Docker Engine, não infraestrutura física independente.

## 11. Atividade orientada para os alunos

1. Use **Use this template** (quando habilitado) para criar um repositório individual, ou faça Fork.
2. Clone o repositório individual.
3. Execute a aplicação e confirme `GET /health`.
4. Execute `npm run lint`, `npm run build` e `npm test`.
5. Crie uma branch e altere uma regra de validação de forma que um teste falhe.
6. Abra um Pull Request e observe a CI barrar a alteração.
7. Corrija o defeito, confirme a aprovação dos gates e faça merge.
8. Confira a publicação da imagem no GHCR.
9. Promova a tag SHA para staging, execute o smoke test e registre evidências.
10. Com autorização, promova a mesma tag para produção simulada.
11. Explique por que não se deve promover `latest` sem rastreabilidade.

## 12. Evidências de aprendizagem

- Pull Request com execução dos checks.
- Resultado dos testes automatizados.
- Link/tag da imagem publicada no GHCR.
- Evidência do smoke test em staging.
- Registro da aprovação antes da produção simulada.
- Identificação da tag SHA usada nos dois ambientes.

## 13. Limitações e segurança

- Banco e API são exemplos didáticos; credenciais do Compose local são exclusivamente para laboratório.
- Não há autenticação, autorização, proteção contra abuso ou política de retenção.
- Não utilize CPFs reais. Os exemplos são fictícios.
- A checagem do CPF verifica apenas 11 dígitos, não sua validade matemática.
- Staging e produção simulada compartilham o mesmo host Docker, embora usem serviços e volumes distintos.
- A publicação GHCR exige que Actions esteja habilitado e que as permissões do workflow sejam aceitas.
- O repositório-base deve ser configurado como Template repository pelo proprietário em **Settings → General → Template repository**.

Consulte também `docs/EXECUCAO_TESTES.md` para diferenciar testes de API, integração MySQL e smoke test.

## 14. Encerramento e limpeza

```bash
docker compose down
```

Remova volumes apenas se desejar apagar permanentemente os dados de laboratório:
```bash
docker compose down -v
```

## Referências oficiais

- Node.js Test Runner: https://nodejs.org/api/test.html
- Fastify Testing: https://fastify.dev/docs/latest/Guides/Testing/
- Docker Compose: https://docs.docker.com/compose/
- GitHub Actions: https://docs.github.com/actions
- GitHub Container Registry: https://docs.github.com/packages/working-with-a-github-packages-registry/working-with-the-container-registry
- Portainer: https://docs.portainer.io/
