# Autenticação da máquina de implantação no GHCR

## Objetivo

Permitir que o Docker Engine da máquina de implantação baixe uma imagem privada publicada no GitHub Container Registry (GHCR). Essa autenticação é feita no host que executa Docker, antes do comando `docker compose pull` ou `docker compose up`.

**Não confunda duas credenciais diferentes:**
- Credenciais do GHCR: autorizam baixar a imagem do registry.
- Credenciais da aplicação/MySQL: são usadas pelos containers em tempo de execução.

O token do GitHub não deve ser enviado como variável de ambiente para a API ou para o MySQL e não deve aparecer nos arquivos Compose.

## 1. Preparar a permissão no GitHub

1. Acesse as configurações de tokens pessoais do GitHub: https://github.com/settings/tokens
2. Crie um **Personal access token (classic)** com o escopo mínimo `read:packages`.
3. A conta proprietária do token também precisa ter permissão de leitura no pacote GHCR.
4. Se a organização exigir SSO, autorize o token para essa organização.
5. Armazene o token em um gerenciador de segredos. Não o coloque no repositório, em `.env`, no Compose, em scripts versionados ou em mensagens.

Para baixar imagens privadas do GitHub Container Registry, a documentação do GitHub exige PAT classic com `read:packages` e permissão de leitura na imagem/pacote. Para pacotes públicos, o login não é necessário para baixar.

## 2. Autenticar no Windows com Docker Desktop

Abra o PowerShell na máquina que fará a implantação. Use o nome de usuário da conta GitHub que tem acesso ao pacote:

```powershell
docker login ghcr.io --username SEU_USUARIO_GITHUB
```

Quando solicitado, cole o PAT classic com `read:packages` no campo de senha. O terminal não deve exibir o token enquanto ele é digitado. Não use `-p` nem coloque o token diretamente no comando.

Resultado esperado:

```text
Login Succeeded
```

Docker Desktop normalmente integra o armazenamento de credenciais ao gerenciador seguro do sistema operacional. Em servidores sem Docker Desktop, configure um credential helper/store compatível; sem isso, o Docker pode gravar credenciais codificadas em Base64 no arquivo de configuração, o que não equivale a criptografia.

## 3. Autenticar no Linux

Em uma máquina Linux dedicada, prefira um credential helper/store seguro. Para autenticação interativa:

```bash
docker login ghcr.io --username SEU_USUARIO_GITHUB
```

Informe o PAT classic com `read:packages` quando solicitado. Em automações não interativas, obtenha o token de um cofre de segredos e envie-o pela entrada padrão, nunca como argumento:

```bash
printf '%s' "$GHCR_READ_TOKEN" | docker login ghcr.io --username "$GHCR_USERNAME" --password-stdin
```

Nesse exemplo, `GHCR_READ_TOKEN` deve ser injetado pelo mecanismo de segredos do ambiente de implantação, não salvo em arquivo versionado. Proteja também o perfil do usuário que executa Docker, pois ele contém a configuração/credencial do registry.

## 4. Definir a imagem e validar a leitura

Use a tag SHA publicada pelo workflow, e não `latest`, para identificar exatamente a versão aprovada.

PowerShell:

```powershell
$env:IMAGE = "ghcr.io/USUARIO/aula_cicd:sha-SHA_COMPLETO"
docker pull $env:IMAGE
```

Linux:

```bash
export IMAGE="ghcr.io/USUARIO/aula_cicd:sha-SHA_COMPLETO"
docker pull "$IMAGE"
```

Se `docker pull` terminar com sucesso, a máquina conseguiu ler a imagem. Se retornar `denied` ou `unauthorized`, verifique: token classic, escopo `read:packages`, usuário correto, permissão de leitura no pacote, SSO e nome/tag exatos da imagem.

## 5. Implantar com Docker Compose

Os arquivos `deploy/compose.staging.yml` e `deploy/compose.production.yml` já recebem a imagem por `IMAGE`. Não precisam receber usuário ou token do GHCR.

PowerShell — staging:

```powershell
$env:IMAGE = "ghcr.io/USUARIO/aula_cicd:sha-SHA_COMPLETO"
$env:STAGING_DB_PASSWORD = "SENHA_DIDATICA_FORTE"
$env:STAGING_MYSQL_ROOT_PASSWORD = "OUTRA_SENHA_DIDATICA"

docker compose -f deploy/compose.staging.yml pull api
docker compose -f deploy/compose.staging.yml up -d
Invoke-RestMethod http://localhost:3001/health
```

Depois da validação e aprovação, produção simulada:

```powershell
$env:PROD_DB_PASSWORD = "SENHA_DIDATICA_FORTE"
$env:PROD_MYSQL_ROOT_PASSWORD = "OUTRA_SENHA_DIDATICA"

docker compose -f deploy/compose.production.yml pull api
docker compose -f deploy/compose.production.yml up -d
Invoke-RestMethod http://localhost:3002/health
```

As senhas acima são marcadores didáticos: substitua-as por segredos distintos, fornecidos pelo ambiente, e não reutilize credenciais de laboratório. Os comandos de exemplo não transformam o projeto em uma implantação de produção real.

## 6. Encerrar ou trocar a identidade autenticada

Para remover a autenticação GHCR do usuário Docker atual:

```bash
docker logout ghcr.io
```

Faça isso somente quando não precisar mais baixar/atualizar imagens privadas com essa identidade. Em um host compartilhado, não use uma conta pessoal com permissões amplas; prefira uma identidade técnica controlada, com acesso apenas aos pacotes necessários.

## 7. Regras de segurança para este laboratório

- Nunca coloque PAT em `docker-compose.yml`, `.env`, Dockerfile, workflow, script versionado ou linha de comando com `-p`.
- Não passe o PAT como variável de ambiente de um container.
- Use PAT classic com apenas `read:packages` na máquina que só precisa baixar imagens.
- O token de publicação da GitHub Actions é separado: o workflow usa `GITHUB_TOKEN` com `packages: write`; não reutilize esse token no host de implantação.
- Restrinja o acesso ao usuário/serviço que executa Docker e ao armazenamento de credenciais.
- Revogue o PAT se houver suspeita de exposição e gere outro.
- Mantenha senhas do MySQL separadas das credenciais GHCR.
- Para produção real, use um cofre de segredos, identidades técnicas, rotação e política de acesso mínima; as senhas didáticas do Compose não são adequadas.

## Referências oficiais

- GitHub — Working with the Container registry: https://docs.github.com/packages/working-with-a-github-packages-registry/working-with-the-container-registry
- GitHub — About permissions for GitHub Packages: https://docs.github.com/packages/learn-github-packages/about-permissions-for-github-packages
- Docker — docker login e credential stores: https://docs.docker.com/reference/cli/docker/login/
- Docker Compose — secrets: https://docs.docker.com/compose/how-tos/use-secrets/
