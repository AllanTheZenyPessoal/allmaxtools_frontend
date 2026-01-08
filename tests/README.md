# Testes E2E - Playwright

Este diretório contém os testes end-to-end (E2E) do projeto usando [Playwright](https://playwright.dev/).

## Estrutura

```
tests/
├── fixtures/
│   ├── page-objects.ts      # Page Object Models (POM)
│   └── test-data.ts         # Dados de teste
├── components/
│   ├── login.e2e.spec.ts        # Testes do componente de Login
│   ├── user-management.e2e.spec.ts  # Testes de Gerenciamento de Usuários
│   ├── perfil.e2e.spec.ts       # Testes do componente de Perfil
│   ├── sales-order.e2e.spec.ts  # Testes de Pedido de Venda
│   └── sales-list.e2e.spec.ts   # Testes de Lista de Pedidos
└── e2e-complete-flow.spec.ts    # Teste completo do fluxo do usuário
```

## Pré-requisitos

1. **Aplicação Angular rodando**:
   ```bash
   npm start
   ```
   A aplicação deve estar acessível em `http://localhost:4200`

2. **Backend FastAPI rodando**:
   ```bash
   npm run backend:dev
   ```
   O backend deve estar acessível em `http://localhost:8000`

3. **Browsers do Playwright instalados**:
   ```bash
   npx playwright install
   ```

## Executando os Testes

### Todos os testes
```bash
npm run test:e2e
```

### Com interface visual (UI Mode)
```bash
npm run test:e2e:ui
```

### Com navegador visível (headed)
```bash
npm run test:e2e:headed
```

### Em modo debug
```bash
npm run test:e2e:debug
```

### Testes específicos por componente

```bash
# Testes de Login
npm run test:e2e:login

# Testes de Usuários (management + perfil)
npm run test:e2e:users

# Testes de Vendas (order + list)
npm run test:e2e:sales

# Fluxo completo E2E
npm run test:e2e:flow
```

### Ver relatório de testes
```bash
npm run test:e2e:report
```

## Cenários de Teste

### 1. Login (`login.e2e.spec.ts`)
- ✅ Exibição do formulário de login
- ✅ Credenciais pré-preenchidas para teste
- ✅ Login com sucesso (superadmin)
- ✅ Login com credenciais inválidas
- ✅ Validação de formulário vazio
- ✅ Toggle de visibilidade da senha
- ✅ Redirecionamento de usuário logado

### 2. Gerenciamento de Usuários (`user-management.e2e.spec.ts`)
- ✅ Exibição da página de gerenciamento
- ✅ Tabela de usuários
- ✅ Badges de roles e status
- ✅ Botões de edição
- ✅ Navegação para edição de perfil
- ✅ Paginação

### 3. Perfil (`perfil.e2e.spec.ts`)
- ✅ Exibição do próprio perfil
- ✅ Edição de username/email/telefone
- ✅ Seção de alteração de senha
- ✅ Validações do formulário
- ✅ Edição de perfil de outro usuário
- ✅ Zona de perigo (excluir conta)

### 4. Pedido de Venda (`sales-order.e2e.spec.ts`)
- ✅ Exibição do formulário
- ✅ Campos obrigatórios (parceiro, filial, data entrega)
- ✅ Autocomplete de parceiros e filiais
- ✅ Tabela de itens do pedido
- ✅ Adicionar/remover itens
- ✅ Cálculo de totais
- ✅ Validação de formulário

### 5. Lista de Pedidos (`sales-list.e2e.spec.ts`)
- ✅ Exibição da lista de pedidos
- ✅ Filtro por período (date range)
- ✅ Filtro por parceiro de negócio
- ✅ Filtro por usuário criador
- ✅ Aplicar e limpar filtros
- ✅ Paginação da tabela
- ✅ Navegação para novo pedido

### 6. Fluxo Completo (`e2e-complete-flow.spec.ts`)
1. ✅ Login com superadmin
2. ✅ Acessar gerenciamento de usuários
3. ✅ Editar um usuário existente
4. ✅ Verificar login funciona
5. ✅ Acessar funcionalidade de criação de usuário
6. ✅ Editar outro usuário
7. ✅ Verificar página home após login
8. ✅ Criar pedido de venda (preencher formulário)
9. ✅ Testar lista de pedidos com filtros

## Configuração

O arquivo `playwright.config.ts` contém as configurações:

- **Base URL**: `http://localhost:4200`
- **Browser**: Chromium (apenas)
- **Timeout**: 60 segundos por teste
- **Screenshots**: Apenas em falhas
- **Vídeo**: Retido em falhas
- **Traces**: Primeira tentativa após falha

## Credenciais de Teste

```typescript
// Superadmin (pré-configurado no sistema)
{
  email: 'superadmin@gmail.com',
  password: '123123123'
}
```

## Screenshots e Relatórios

Os testes geram screenshots em `test-results/` durante a execução:
- `01-*.png` - Screenshots do fluxo completo
- Relatório HTML em `playwright-report/`

## Dicas

1. **Primeiro execute em modo headed** para visualizar o que está acontecendo:
   ```bash
   npm run test:e2e:headed
   ```

2. **Use o UI mode** para debugging interativo:
   ```bash
   npm run test:e2e:ui
   ```

3. **Para CI/CD**, use:
   ```bash
   npm run test:e2e -- --reporter=github
   ```

4. **Para gerar código** de teste automaticamente:
   ```bash
   npx playwright codegen http://localhost:4200
   ```

## Troubleshooting

### Teste falha com timeout
- Verifique se a aplicação está rodando
- Aumente o timeout no `playwright.config.ts`
- Verifique se o seletor está correto

### Elementos não encontrados
- Use Playwright Inspector: `npm run test:e2e:debug`
- Verifique se o seletor é único
- Adicione waits explícitos se necessário

### Login falha
- Verifique se o backend está rodando
- Verifique as credenciais em `test-data.ts`
- Verifique se o usuário superadmin existe no banco
