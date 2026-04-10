# Endpoints de Integracao - Auto Trade Backend

Este documento lista os endpoints ativos para integracao da aplicacao.

## Base URL

- Desenvolvimento (Docker): http://localhost:8181
- Documentacao Swagger: http://localhost:8181/docs
- OpenAPI JSON: http://localhost:8181/openapi.json

## Autenticacao

O backend usa JWT Bearer Token.

Header para endpoints protegidos:

Authorization: Bearer SEU_TOKEN_AQUI

## Endpoints Publicos

### Healthcheck

- Metodo: GET
- URL: /health
- Auth: nao

Resposta esperada:

{
  "status": "healthy"
}

### Root

- Metodo: GET
- URL: /
- Auth: nao

### Config

- Metodo: GET
- URL: /config
- Auth: nao

### Login (JSON)

- Metodo: POST
- URL: /auth/login/
- Auth: nao
- Content-Type: application/json

Body:

{
  "email": "superadmin@gmail.com",
  "password": "123123123"
}

Resposta:

{
  "access_token": "...",
  "token_type": "bearer",
  "user": {
    "id_user": 1,
    "username": "superadmin",
    "email": "superadmin@gmail.com",
    "role": "superadmin",
    "company_id": null
  }
}

### Registro

- Metodo: POST
- URL: /auth/register/
- Auth: nao
- Content-Type: application/json

Body:

{
  "username": "novo_usuario",
  "email": "novo@empresa.com",
  "password": "senha123",
  "phone": "11999999999"
}

### Gerar Token (form-data)

- Metodo: POST
- URL: /token_generate/
- Auth: nao
- Content-Type: application/x-www-form-urlencoded

Campos:

- username: email do usuario
- password: senha do usuario

### Gerar Token (JSON)

- Metodo: POST
- URL: /token_generate_json/
- Auth: nao
- Content-Type: application/json

Body:

{
  "username": "superadmin@gmail.com",
  "password": "123123123"
}

## Endpoints de Usuario (Protegidos)

Todos exigem Authorization: Bearer TOKEN.

### Login legado

- Metodo: POST
- URL: /user/login/
- Observacao: endpoint marcado como deprecated

### Criar usuario

- Metodo: POST
- URL: /user/create/
- Body:

{
  "username": "user1",
  "email": "user1@empresa.com",
  "password": "senha123",
  "phone": "11999999999",
  "role": "user",
  "company_id": null
}

### Ler usuario por id

- Metodo: GET
- URL: /user/read/{user_id}

### Listar usuarios

- Metodo: GET
- URL: /user/list/

### Atualizar usuario

- Metodo: PUT
- URL: /user/update/{user_id}
- Body parcial permitido:

{
  "username": "novo_nome",
  "phone": "11988888888"
}

### Excluir usuario

- Metodo: DELETE
- URL: /user/delete/{user_id}

## Endpoints Crypto

### Iniciar rotina (play)

- Metodo: POST
- URL: /crypto/play
- Auth: sim
- Content-Type: application/json

Body:

{
  "interval_seconds": 5
}

Resposta:

{
  "status": "running",
  "interval_seconds": 5,
  "started_at": "2026-04-10T21:00:00.000000"
}

### Parar rotina (stop)

- Metodo: POST
- URL: /crypto/stop
- Auth: sim

### Status da rotina

- Metodo: GET
- URL: /crypto/status
- Auth: nao

Resposta:

{
  "is_running": true,
  "interval_seconds": 5,
  "started_at": "2026-04-10T21:00:00.000000",
  "stopped_at": null
}

### Ultimos precos BTC/ETH

- Metodo: GET
- URL: /crypto/prices/latest
- Auth: nao

Resposta:

{
  "btc": {
    "symbol": "BTC",
    "pair": "BTCUSDT",
    "price_usdt": 87500.12,
    "price_change_percent_24h": 1.42,
    "high_24h": 88210.0,
    "low_24h": 86100.5,
    "volume_quote_24h": 123456789.0,
    "created_at": "2026-04-10T21:00:05"
  },
  "eth": {
    "symbol": "ETH",
    "pair": "ETHUSDT",
    "price_usdt": 3240.55,
    "price_change_percent_24h": 0.91,
    "high_24h": 3290.0,
    "low_24h": 3180.0,
    "volume_quote_24h": 98765432.1,
    "created_at": "2026-04-10T21:00:05"
  }
}

### Historico por simbolo

- Metodo: GET
- URL: /crypto/prices/history/{symbol}?limit=100
- Auth: nao
- symbol aceito: BTC ou ETH
- limit: minimo 1, maximo 1000

Exemplo:

GET /crypto/prices/history/BTC?limit=50

## WebSocket de Precos em Tempo Real

### Conexao

- URL WS: ws://localhost:8181/crypto/ws/prices
- Auth no WS: nao exigida no endpoint atual

### Evento enviado pelo servidor

{
  "type": "price_update",
  "data": [
    {
      "symbol": "BTC",
      "pair": "BTCUSDT",
      "price_usdt": 87500.12,
      "price_change_percent_24h": 1.42,
      "high_24h": 88210.0,
      "low_24h": 86100.5,
      "volume_quote_24h": 123456789.0,
      "created_at": "2026-04-10T21:00:05"
    },
    {
      "symbol": "ETH",
      "pair": "ETHUSDT",
      "price_usdt": 3240.55,
      "price_change_percent_24h": 0.91,
      "high_24h": 3290.0,
      "low_24h": 3180.0,
      "volume_quote_24h": 98765432.1,
      "created_at": "2026-04-10T21:00:05"
    }
  ]
}

### Observacao para cliente WS

Mantenha a conexao ativa enviando mensagens periodicas simples (ex: "ping") para evitar timeout em alguns ambientes/proxies.

## Fluxo recomendado para aplicacao

1. Fazer login em /auth/login/ ou /token_generate/.
2. Guardar access_token.
3. Usar Bearer token para endpoints protegidos (/user/*, /crypto/play, /crypto/stop).
4. Iniciar rotina cripto com /crypto/play.
5. Consumir tempo real via /crypto/ws/prices.
6. Usar /crypto/prices/latest e /crypto/prices/history/{symbol} para fallback/persistencia local.

## Codigos HTTP comuns

- 200: sucesso
- 201: criado com sucesso
- 400: payload invalido
- 401: token ausente/invalido
- 403: sem permissao
- 404: recurso nao encontrado
- 422: erro de validacao de schema
- 500: erro interno
