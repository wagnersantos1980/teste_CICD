# Roteiro de aula prática — Pipelines de CI/CD

## Resultados esperados
Ao final, o estudante deverá explicar a diferença entre integração contínua e entrega/implantação contínua, executar testes automatizados, interpretar gates de qualidade, rastrear uma imagem pelo SHA e justificar uma promoção entre ambientes.

## Preparação do professor
- Confirmar Node.js 22, Docker Desktop e Git.
- Habilitar Actions no repositório.
- Habilitar o GHCR no contexto da conta.
- Habilitar Template repository em Settings → General.
- Executar previamente a aplicação com Docker Compose.
- Preparar uma tag SHA publicada e verificar se o pacote pode ser baixado pelo ambiente de demonstração.
- Não utilizar dados pessoais reais nem credenciais de produção.

## Sequência sugerida (50 minutos)
| Tempo | Etapa | Demonstração/evidência |
|---|---|---|
| 0–5 min | Problema e objetivo | Fluxo commit → CI → artefato → staging → produção |
| 5–12 min | Código e arquitetura | API Fastify, repositório, MySQL e REST |
| 12–20 min | Testes e quality gates | npm run lint, npm run build, npm test |
| 20–28 min | Pipeline GitHub Actions | Abrir workflow, observar jobs e critérios de bloqueio |
| 28–34 min | Publicação de artefato | GHCR e tag SHA imutável |
| 34–42 min | Homologação | Subir staging e executar GET /health |
| 42–47 min | Promoção | Aprovar e implantar a mesma tag em produção simulada |
| 47–50 min | Síntese | Perguntas de verificação e evidências |

## Demonstração de falha controlada
1. Criar branch de atividade.
2. Alterar a validação de CPF ou a resposta esperada de um teste.
3. Abrir Pull Request.
4. Mostrar que o job falha e a imagem não é publicada.
5. Corrigir e enviar novo commit.
6. Mostrar os gates verdes.

## Perguntas de avaliação formativa
- Por que executar testes antes de construir/publicar a imagem?
- O que um status verde da CI comprova e o que não comprova?
- Por que identificar uma imagem pelo SHA?
- Qual é a função do smoke test em staging?
- Por que produção exige aprovação e plano de retorno?

## Rubrica sugerida
| Critério | Peso |
|---|---:|
| Execução local e entendimento da API | 15% |
| Testes e interpretação de falhas | 25% |
| Leitura do pipeline e gates | 20% |
| Rastreabilidade do artefato | 15% |
| Smoke test e justificativa da promoção | 25% |

## Contingência
- Se GHCR falhar por permissão, demonstrar CI e construir a imagem localmente.
- Se Docker Desktop não iniciar, demonstrar os logs do workflow e usar a API com Node.js/MySQL local.
- Se o pacote GHCR for privado, conceder leitura ao ambiente de deploy ou usar PAT com read:packages fora do código.
- Se o tempo acabar, interromper antes da produção simulada; a promoção deve ser apresentada como etapa condicionada à aprovação.
