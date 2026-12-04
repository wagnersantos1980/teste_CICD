# Execução e interpretação dos testes

## Testes de API (sem banco externo)
O arquivo `tests/api.test.mjs` usa o test runner nativo do Node.js e `fastify.inject()`. Ele valida o contrato HTTP e regras de entrada usando um repositório em memória.

```bash
npm run build
npm test
```

Os testes MySQL ficam ignorados por padrão quando `RUN_MYSQL_INTEGRATION` não está habilitado.

## Testes de integração com MySQL
Com o MySQL iniciado e o schema criado:
```bash
# Linux/macOS
RUN_MYSQL_INTEGRATION=true npm test

# PowerShell
$env:RUN_MYSQL_INTEGRATION="true"
npm test
Remove-Item Env:RUN_MYSQL_INTEGRATION
```

Variáveis opcionais: DB_HOST, DB_PORT, DB_NAME, DB_USER e DB_PASSWORD.

## Diferença conceitual
- Teste unitário/contratual: isola a camada de persistência e verifica as respostas HTTP e regras da aplicação.
- Teste de integração: conecta a aplicação a um MySQL real e verifica gravação e consulta persistente.
- Smoke test: após implantação, verifica rapidamente se a API e o banco estão disponíveis no ambiente alvo.

O smoke test de staging é executado com `scripts/smoke-test.ps1 -Environment staging`. Ele não substitui os testes funcionais ou de integração.
