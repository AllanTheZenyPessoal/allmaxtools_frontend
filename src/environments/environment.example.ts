// 🔑 EXEMPLO: Como configurar token permanente no environment.ts
// Copie este conteúdo e cole em: frontend/src/environments/environment.ts

export const environment = {
  production: false,
  apiUrl: 'http://localhost:8000',
  authTokenKey: 'auth_token',
  userDataKey: 'user_data',
  enableDebug: true,
  
  // ✅ COLE SEU TOKEN AQUI ↓
  // Substitua a string vazia pelo token JWT que você gerou
  permanentBearerToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJzdXBlcmFkbWluQGdtYWlsLmNvbSIsInVzZXJuYW1lIjoic3VwZXJhZG1pbiIsImlkX3VzZXIiOjEsImV4cCI6MTc2Mjc5OTIzMn0.9tXUEPT_PCvrzPi5XESrlIjWCgDUM-FaLFg5CCNQiR8'
  
  // 💡 DICAS:
  // - Para desabilitar: deixe a string vazia ''
  // - Token expira: gere um novo quando der erro 401
  // - Apenas para desenvolvimento: NUNCA em produção!
};

/* 
📋 COMO OBTER UM NOVO TOKEN:

1. No PowerShell do backend:
   cd c:\Users\Administrador\Downloads\Projects\prototype\backend\app
   .\test_token.ps1

2. Ou via cURL:
   curl -X POST "http://localhost:8000/token_generate/" \
     -H "Content-Type: application/x-www-form-urlencoded" \
     -d "username=superadmin@gmail.com&password=123123123"

3. Copie o "access_token" da resposta
4. Cole aqui no permanentBearerToken

✨ PRONTO! Todas as requisições usarão esse token automaticamente!
*/
