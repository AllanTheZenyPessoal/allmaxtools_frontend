import { UserRole } from '../app/models/user.model';

export interface Environment {
  production: boolean;
  apiUrl: string;
  
  // Debug configurations
  debugMode?: boolean;
  skipApiAuth?: boolean;
  mockLogin?: boolean;
  
  // 🔓 Desabilita autenticação completamente (desenvolvimento)
  skipAuthentication?: boolean;
  
  // 🚫 Desabilita TODAS as chamadas HTTP à API (modo offline)
  // Útil para desenvolver frontend sem backend rodando
  disableHttpCalls?: boolean;
  
  // Token permanente para desenvolvimento/testes
  // Permite usar um token JWT fixo sem precisar fazer login
  permanentBearerToken?: string;
  
  // Mock data for testing
  mockUsers?: Array<{
    id: string;
    username: string;
    email: string;
    role: UserRole;
    companyId: string | null;
    isActive: boolean;
  }>;
  
  mockCredentials?: {
    [key: string]: {
      username: string;
      password: string;
    };
  };
}
