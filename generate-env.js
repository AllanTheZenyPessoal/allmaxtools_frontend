#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

// Carregar dotenv para ler o .env
require('dotenv').config();

const envVars = {
  API_URL: process.env.API_URL || 'http://localhost:8000',
  ENABLE_DEBUGGING: process.env.ENABLE_DEBUGGING === 'true',
  SKIP_AUTHENTICATION: process.env.SKIP_AUTHENTICATION === 'true', 
  SKIP_API_AUTH: process.env.SKIP_API_AUTH === 'true',
  MOCK_LOGIN: process.env.MOCK_LOGIN === 'true',
  DISABLE_HTTP_CALLS: process.env.DISABLE_HTTP_CALLS === 'true',
  PERMANENT_BEARER_TOKEN: process.env.PERMANENT_BEARER_TOKEN || ''
};

// Template para environment.ts (desenvolvimento)
const developmentEnvContent = `// Environment configuration for development
// This file is generated automatically from .env variables
// DO NOT EDIT MANUALLY - Use .env file instead

export const environment = {
  production: false,
  apiUrl: '${envVars.API_URL}',
  authTokenKey: 'auth_token',
  userDataKey: 'user_data',
  enableDebug: ${envVars.ENABLE_DEBUGGING},
  
  // 🔓 Modo de desenvolvimento sem autenticação
  skipAuthentication: ${envVars.SKIP_AUTHENTICATION},
  
  // 🚫 Desabilita TODAS as chamadas HTTP (modo offline)
  disableHttpCalls: ${envVars.DISABLE_HTTP_CALLS},
  
  // Token permanente para desenvolvimento (opcional)
  permanentBearerToken: '${envVars.PERMANENT_BEARER_TOKEN}',
  
  // Configurações adicionais de desenvolvimento
  skipApiAuth: ${envVars.SKIP_API_AUTH},
  mockLogin: ${envVars.MOCK_LOGIN}
};
`;

// Template para environment.production.ts
const productionEnvContent = `// Environment configuration for production
// This file is generated automatically from .env variables
// DO NOT EDIT MANUALLY - Use .env.production file instead

export const environment = {
  production: true,
  apiUrl: '${process.env.API_URL || 'https://api.yourapp.com'}',
  authTokenKey: 'auth_token',
  userDataKey: 'user_data',
  enableDebug: false,
  
  // 🔓 Autenticação sempre habilitada em produção
  skipAuthentication: false,
  
  // 🚫 HTTP calls sempre habilitados em produção
  disableHttpCalls: false,
  
  // Token deve ser vazio em produção por segurança
  permanentBearerToken: '',
  
  // Configurações de produção seguras
  skipApiAuth: false,
  mockLogin: false
};
`;

const environmentsDir = path.join(__dirname, 'src', 'environments');

// Escrever arquivos
try {
  // Gerar environment.ts (arquivo base importado pelo Angular)
  fs.writeFileSync(path.join(environmentsDir, 'environment.ts'), developmentEnvContent);
  fs.writeFileSync(path.join(environmentsDir, 'environment.development.ts'), developmentEnvContent);
  fs.writeFileSync(path.join(environmentsDir, 'environment.production.ts'), productionEnvContent);
  
  console.log('✅ Environment files generated successfully!');
  console.log('📁 Generated:');
  console.log('   - environment.ts (base)');
  console.log('   - environment.development.ts');
  console.log('   - environment.production.ts'); 
  console.log('');
  console.log('🔧 Current variables from .env:');
  console.log('   API_URL:', envVars.API_URL);
  console.log('   ENABLE_DEBUGGING:', envVars.ENABLE_DEBUGGING);
  console.log('   SKIP_AUTHENTICATION:', envVars.SKIP_AUTHENTICATION);
  console.log('   PERMANENT_BEARER_TOKEN:', envVars.PERMANENT_BEARER_TOKEN ? '***SET***' : 'empty');
  
} catch (error) {
  console.error('❌ Error generating environment files:', error.message);
  process.exit(1);
}
