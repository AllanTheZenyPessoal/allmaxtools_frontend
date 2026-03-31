# AllMaxTools — API Reference

> Reference for all HTTP endpoints in the AllMaxTools backend.
> Last updated: 2026-03-16

---

## Table of Contents

- [General Information](#general-information)
- [Error Convention](#error-convention)
- [Authentication](#1-authentication)
- [Token Generation](#2-token-generation)
- [User Management](#3-user-management)
- [User Permissions](#4-user-permissions)
- [Sales Order](#5-sales-order)
- [Business Partner](#6-business-partner)
- [Company](#7-company)
- [Authorization (Superadmin)](#8-authorization-superadmin)
- [Auxiliary Resources](#9-auxiliary-resources)
- [Model Reference](#model-reference)
- [Payload Examples](#payload-examples)

---

## General Information

| Item | Value |
|------|-------|
| **Base URL (Docker)** | `http://localhost:8181` |
| **Base URL (local dev)** | `http://localhost:8000` |
| **Auth mechanism** | JWT Bearer token |
| **Content-Type** | `application/json` |
| **API Docs** | `{base_url}/docs` (Swagger UI) |

---

## Error Convention

### Standard Error Response Body

```json
{
  "detail": "Error description"
}
```

### Common HTTP Error Codes

| Code | Meaning | Example `detail` |
|------|---------|-----------------|
| `400` | Bad Request | `"Email already registered"` |
| `401` | Unauthorized / Invalid credentials | `"Invalid email or password"` |
| `403` | Forbidden (insufficient role/permission) | `"Access denied"` |
| `404` | Resource not found | `"User not found"` |
| `422` | Validation error | FastAPI auto-generated validation errors |
| `500` | Internal server error | `"An error occurred: ..."` |

---

## 1. Authentication

---

### 1.1 Login

| | |
|---|---|
| **Method** | `POST` |
| **URL** | `/auth/login/` |
| **Auth required** | No |

> **Note:** `/user/login/` also exists but is **deprecated**. Use `/auth/login/` instead.

#### Request Body

```json
{
  "email": "superadmin@gmail.com",
  "password": "123123123"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `email` | `EmailStr` | Yes | User email (validated) |
| `password` | `string` | Yes | User password |

#### Success Response — `200 OK`

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "user": {
    "id_user": 1,
    "username": "superadmin",
    "email": "superadmin@gmail.com",
    "role": "superadmin",
    "company_id": null
  }
}
```

#### Error Responses

**`401 Unauthorized`** — Invalid credentials

```json
{
  "detail": "Invalid email or password"
}
```

**`403 Forbidden`** — Account disabled

```json
{
  "detail": "User account is disabled"
}
```

---

### 1.2 Register

| | |
|---|---|
| **Method** | `POST` |
| **URL** | `/auth/register/` |
| **Auth required** | No |

#### Request Body

```json
{
  "username": "novousuario",
  "email": "novousuario@teste.com",
  "password": "senha123456",
  "phone": "11966666666"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `username` | `string` | Yes | Display name |
| `email` | `EmailStr` | Yes | User email (validated) |
| `password` | `string` | Yes | User password |
| `phone` | `string` | No | Phone number |

#### Success Response — `201 Created`

```json
{
  "message": "User created successfully",
  "user_id": 2
}
```

> **Note:** No token is returned on registration. The user must login separately after registering.

#### Error Responses

**`400 Bad Request`** — Email or username already registered

```json
{
  "detail": "Email already registered"
}
```

```json
{
  "detail": "Username already registered"
}
```

---

## 2. Token Generation

---

### 2.1 Generate Token (Form Data)

| | |
|---|---|
| **Method** | `POST` |
| **URL** | `/token_generate/` |
| **Auth required** | No |
| **Content-Type** | `application/x-www-form-urlencoded` |

#### Request Body (OAuth2 form data)

```
username=superadmin@gmail.com&password=123123123
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `username` | `string` | Yes | User email (field named `username` per OAuth2 spec) |
| `password` | `string` | Yes | User password |

#### Success Response — `200 OK`

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

Response also includes `Authorization: Bearer <token>` header.

#### Error Responses

**`401 Unauthorized`**

```json
{
  "detail": "Incorrect email or password"
}
```

**`403 Forbidden`** — Account inactive

```json
{
  "detail": "User account is inactive"
}
```

---

### 2.2 Generate Token (JSON)

| | |
|---|---|
| **Method** | `POST` |
| **URL** | `/token_generate_json/` |
| **Auth required** | No |

#### Request Body

```json
{
  "username": "superadmin@gmail.com",
  "password": "123123123"
}
```

#### Success Response — `200 OK`

Same as [2.1](#21-generate-token-form-data).

---

## 3. User Management

---

### 3.1 List Users

| | |
|---|---|
| **Method** | `GET` |
| **URL** | `/user/list/` |
| **Auth required** | Yes |
| **Permission** | `user.list` |

#### Filtering Logic

- **Superadmin** → sees `superadmin` and `admin` users (excluding self)
- **Admin** → sees `user` role users from same company (excluding self)
- **User** → returns empty list `[]`

#### Success Response — `200 OK`

```json
[
  {
    "id_user": 10,
    "username": "user1",
    "email": "user1@example.com",
    "phone": "+55111111111",
    "token": null,
    "role": "user",
    "company_id": 5,
    "created_at": "2025-02-01T09:00:00",
    "updated_at": "2025-03-10T12:30:00",
    "active": true
  }
]
```

---

### 3.2 Get User by ID

| | |
|---|---|
| **Method** | `GET` |
| **URL** | `/user/read/{user_id}` |
| **Auth required** | Yes |
| **Permission** | `user.read` |

#### Path Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `user_id` | `int` | User ID |

#### Success Response — `200 OK`

```json
{
  "id_user": 1,
  "username": "john_doe",
  "email": "john@example.com",
  "phone": "+55123456789",
  "token": null,
  "role": "admin",
  "company_id": 5,
  "created_at": "2025-03-01T10:30:00",
  "updated_at": "2025-03-15T14:20:00",
  "active": true,
  "permissions": [
    {
      "id_permission": 1,
      "name": "user.create",
      "description": "Can create users",
      "created_at": "2025-01-01T00:00:00"
    }
  ]
}
```

> For superadmin users, `permissions` returns `"All permissions (superadmin)"` instead of an array.

#### Error Responses

**`403 Forbidden`**

```json
{
  "detail": "You can only view users from your own company"
}
```

**`404 Not Found`**

```json
{
  "detail": "User not found"
}
```

---

### 3.3 Create User

| | |
|---|---|
| **Method** | `POST` |
| **URL** | `/user/create/` |
| **Auth required** | Yes |
| **Permission** | `user.create` |

#### Authorization Rules

- **Superadmin** → creates users with `role='admin'`
- **Admin** → creates users with `role='user'`, `company_id` forced to own company
- **User** → `403 Forbidden`, cannot create users

#### Request Body

```json
{
  "username": "novousuario",
  "email": "novousuario@teste.com",
  "password": "senha123456",
  "phone": "11966666666"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `username` | `string` | Yes | Display name |
| `email` | `EmailStr` | Yes | User email |
| `password` | `string` | Yes | Password (hashed with bcrypt before storage) |
| `phone` | `string` | No | Phone number |
| `role` | `string` | No | Auto-set based on who creates (see rules above) |
| `company_id` | `int` | No | Auto-set for admin-created users |
| `active` | `boolean` | No | Auto-set to `true` |

#### Success Response — `201 Created`

```json
{
  "message": "User created successfully",
  "user_id": 3
}
```

#### Error Responses

**`400 Bad Request`** — Duplicate email or username

```json
{
  "detail": "Email already registered"
}
```

```json
{
  "detail": "Username already registered"
}
```

**`403 Forbidden`**

```json
{
  "detail": "Users with 'user' role cannot create new users"
}
```

```json
{
  "detail": "Admin must belong to a company to create users"
}
```

---

### 3.4 Update User

| | |
|---|---|
| **Method** | `PUT` |
| **URL** | `/user/update/{user_id}` |
| **Auth required** | Yes |
| **Permission** | `user.update` |

#### Path Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `user_id` | `int` | User ID |

#### Request Body (partial — only fields to update)

```json
{
  "username": "nome_atualizado",
  "phone": "11977777777"
}
```

> **Note:** `role` and `company_id` are **not** updated via this endpoint even if provided.

#### Success Response — `200 OK`

Returns the full updated User object:

```json
{
  "id_user": 3,
  "username": "nome_atualizado",
  "email": "novousuario@teste.com",
  "phone": "11977777777",
  "token": null,
  "role": "user",
  "company_id": 1,
  "created_at": "2026-03-16T10:00:00",
  "updated_at": "2026-03-16T11:00:00",
  "active": true
}
```

#### Error Responses

**`400 Bad Request`**

```json
{
  "detail": "Username already registered"
}
```

```json
{
  "detail": "Email already registered"
}
```

**`403 Forbidden`**

```json
{
  "detail": "You can only update users from your own company"
}
```

---

### 3.5 Delete User

| | |
|---|---|
| **Method** | `DELETE` |
| **URL** | `/user/delete/{user_id}` |
| **Auth required** | Yes |
| **Permission** | `user.delete` |

#### Path Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `user_id` | `int` | User ID |

#### Success Response — `200 OK`

```json
{
  "message": "User deleted successfully",
  "deleted_user_id": 3
}
```

#### Error Responses

**`403 Forbidden`**

```json
{
  "detail": "You can only delete users from your own company"
}
```

**`404 Not Found`**

```json
{
  "detail": "User not found"
}
```

---

## 4. User Permissions

---

### 4.1 Get User Permissions (via user routes)

| | |
|---|---|
| **Method** | `GET` |
| **URL** | `/user/{user_id}/permissions` |
| **Auth required** | Yes |
| **Permission** | `user.read` |

#### Success Response — `200 OK` (regular user)

```json
{
  "user_id": 10,
  "username": "john_doe",
  "email": "john@example.com",
  "role": "user",
  "company_id": 5,
  "permissions": [
    {
      "id_permission": 1,
      "name": "user.create",
      "description": "Can create users",
      "created_at": "2025-01-01T00:00:00"
    }
  ],
  "total_permissions": 1
}
```

#### Success Response — `200 OK` (superadmin user)

```json
{
  "user_id": 1,
  "username": "superadmin_user",
  "email": "admin@system.com",
  "role": "superadmin",
  "company_id": null,
  "permissions": "ALL_PERMISSIONS",
  "note": "Superadmin has access to all system functions"
}
```

---

### 4.2 Assign Permissions to User

| | |
|---|---|
| **Method** | `POST` |
| **URL** | `/users/{user_id}/permissions/` |
| **Auth required** | Yes |
| **Role required** | `admin` |

#### Request Body

```json
{
  "user_id": 10,
  "permission_keys": ["user.create", "user.read", "sales.create"]
}
```

#### Success Response — `200 OK`

```json
{
  "message": "Permissions assigned successfully",
  "user_id": 10
}
```

> **Note:** This replaces all existing permissions for the user with the provided list.

---

### 4.3 Get User Permissions (via authorization routes)

| | |
|---|---|
| **Method** | `GET` |
| **URL** | `/users/{user_id}/permissions/` |
| **Auth required** | Yes |
| **Role required** | `admin` |

Returns an array of Permission objects for the user.

---

### 4.4 Get Current User Info

| | |
|---|---|
| **Method** | `GET` |
| **URL** | `/me/` |
| **Auth required** | Yes |

#### Success Response — `200 OK`

```json
{
  "id_user": 1,
  "username": "superadmin",
  "email": "superadmin@gmail.com",
  "role": "superadmin",
  "company_id": null
}
```

---

### 4.5 Get My Permissions

| | |
|---|---|
| **Method** | `GET` |
| **URL** | `/me/permissions/` |
| **Auth required** | Yes |

#### Success Response — `200 OK` (superadmin)

```json
{
  "message": "Superadmin has all permissions",
  "permissions": []
}
```

#### Success Response — `200 OK` (regular user)

Returns array of Permission objects.

---

## 5. Sales Order

---

### 5.1 List Sales Orders

| | |
|---|---|
| **Method** | `GET` |
| **URL** | `/salesorder/list/` |
| **Auth required** | Yes |

#### Query Parameters (all optional)

| Parameter | Type | Description |
|-----------|------|-------------|
| `start_date` | `string` | Filter by start date (`YYYY-MM-DD`) |
| `end_date` | `string` | Filter by end date (`YYYY-MM-DD`) |
| `created_by` | `int` | Filter by creator user ID |
| `business_partner_id` | `int` | Filter by business partner |
| `status` | `string` | Filter by status |

#### Success Response — `200 OK`

```json
[
  {
    "id_sales_order": 1,
    "redespacho": 0,
    "data_lancamento": "2026-03-01",
    "data_entrega": "2026-03-20",
    "discount": 10.0,
    "observation": "Pedido de teste",
    "id_company": 1,
    "id_business_partner": 1,
    "id_company_branch": 1,
    "id_company_payment_method": 1,
    "id_company_payment_term": 1,
    "id_company_freight": 1,
    "id_company_utilization": 1,
    "created_by_user_id": 1,
    "created_at": "2026-03-01 10:00:00",
    "business_partner_name": null,
    "branch_name": null,
    "payment_method_name": null,
    "payment_term_name": null,
    "freight_name": null,
    "utilization_name": null,
    "created_by_username": null
  }
]
```

> **Note:** Related entity name fields (`business_partner_name`, `branch_name`, etc.) are currently always `null`. Joins are not yet implemented. Results are ordered by `id_sales_order DESC` (most recent first).

---

### 5.2 Get Sales Order by ID

| | |
|---|---|
| **Method** | `GET` |
| **URL** | `/salesorder/{salesorder_id}` |
| **Auth required** | Yes |

#### Path Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `salesorder_id` | `int` | Sales order ID |

#### Success Response — `200 OK`

```json
{
  "id_sales_order": 1,
  "redespacho": 0,
  "data_lancamento": "2026-03-01",
  "data_entrega": "2026-03-20",
  "discount": 10.0,
  "observation": "Pedido de teste",
  "id_company": 1,
  "id_business_partner": 1,
  "id_company_branch": 1,
  "created_by_user_id": 1
}
```

> **Note:** The single read endpoint returns fewer fields than the list endpoint (no timestamps, no payment/freight/utilization IDs, no related names). Items and history are **not** included.

#### Error Responses

**`404 Not Found`**

```json
{
  "detail": "SalesOrder not found"
}
```

**`403 Forbidden`**

```json
{
  "detail": "Access denied"
}
```

---

### 5.3 Create Sales Order

| | |
|---|---|
| **Method** | `POST` |
| **URL** | `/salesorder/save/` |
| **Auth required** | Yes |

#### Request Body

```json
{
  "redespacho": 0,
  "data_lancamento": "2026-03-16",
  "data_entrega": "2026-04-01",
  "discount": 10.0,
  "observation": "Novo pedido de teste",
  "id_business_partner": 1,
  "id_company_payment_method": 1,
  "id_company_payment_term": 1,
  "id_company_utilization": 1,
  "id_company_branch": 1,
  "id_company_freight": 1
}
```

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `redespacho` | `int` | No | `0` | Reshipment flag |
| `data_lancamento` | `string` | No | today's date | Issue date (`YYYY-MM-DD`), auto-generated if omitted |
| `data_entrega` | `string` | Yes | — | Delivery date (`YYYY-MM-DD`) |
| `discount` | `float` | No | `0` | Order-level discount |
| `observation` | `string` | No | `""` | Free-text observation |
| `id_business_partner` | `int` | Yes | — | Business partner FK |
| `id_company_payment_method` | `int` | No | — | Payment method FK |
| `id_company_payment_term` | `int` | No | — | Payment term FK |
| `id_company_utilization` | `int` | No | — | Utilization FK |
| `id_company_branch` | `int` | Yes | — | Branch FK |
| `id_company_freight` | `int` | No | — | Freight FK |

> **Note:** `id_company` and `created_by_user_id` are set automatically from the authenticated user's token. Items (products) are **not** supported in the create request — there is no items array.

#### Success Response — `201 Created`

```json
{
  "status": "success",
  "message": "Sales order created successfully",
  "id_sales_order": 2
}
```

#### Error Responses

**`403 Forbidden`**

```json
{
  "detail": "You don't have permission to create sales orders"
}
```

---

### 5.4 Update Sales Order

| | |
|---|---|
| **Method** | `PUT` |
| **URL** | `/salesorder/update/{salesorder_id}` |
| **Auth required** | Yes |

#### Path Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `salesorder_id` | `int` | Sales order ID |

#### Request Body (partial — only fields to update)

```json
{
  "discount": 15.0,
  "observation": "Pedido atualizado",
  "data_entrega": "2026-04-15"
}
```

All fields from the create request are accepted but all are optional.

#### Success Response — `200 OK`

```json
{
  "status": "success",
  "message": "Sales order updated successfully",
  "id_sales_order": 2
}
```

#### Error Responses

**`404 Not Found`**

```json
{
  "detail": "Sales order not found"
}
```

**`403 Forbidden`**

```json
{
  "detail": "Access denied"
}
```

---

### 5.5 Delete Sales Order

| | |
|---|---|
| **Method** | `DELETE` |
| **URL** | `/salesorder/delete/{salesorder_id}` |
| **Auth required** | Yes |

#### Path Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `salesorder_id` | `int` | Sales order ID |

#### Success Response — `200 OK`

```json
{
  "message": "Sales order deleted successfully"
}
```

#### Error Responses

**`404 Not Found`**

```json
{
  "detail": "Sales order not found"
}
```

**`403 Forbidden`**

```json
{
  "detail": "Access denied"
}
```

---

## 6. Business Partner

---

### 6.1 Create Business Partner

| | |
|---|---|
| **Method** | `POST` |
| **URL** | `/businnespartner/create/` |
| **Auth required** | Yes |

#### Request Body

```json
{
  "razao_social": "Novo Parceiro LTDA",
  "nome_fantasia": "Novo Parceiro",
  "cnpj": "55667788000111",
  "inscricao_estadual": "111222333",
  "inscricao_municipal": "444555666",
  "cnae": "4711300",
  "suframa": "",
  "regime_especial": 0,
  "sugestao_limite_credito": 5000.0,
  "email": "novoparceiro@teste.com",
  "phone": "1150001000",
  "observation": "Novo parceiro para testes",
  "id_address": {
    "cep": "04567890",
    "city": "Rio de Janeiro",
    "estate": "RJ",
    "adress": "Rua Copacabana",
    "number": 200,
    "neighborhood": "Copacabana",
    "complement": null
  },
  "id_company": 1
}
```

> **Note:** `id_address` accepts an embedded `AddressBase` object — the backend will create the Address record first and link it automatically.

#### Success Response — `201 Created`

Returns the full BusinessPartner database object (SQLAlchemy serialized):

```json
{
  "IdBusinessPartner": 1,
  "razao_social": "Novo Parceiro LTDA",
  "nome_fantasia": "Novo Parceiro",
  "cnpj": "55667788000111",
  "inscricao_estadual": "111222333",
  "inscricao_municipal": "444555666",
  "cnae": "4711300",
  "suframa": "",
  "regime_especial": 0,
  "sugestao_limite_credito": 5000.0,
  "email": "novoparceiro@teste.com",
  "phone": "1150001000",
  "observation": "Novo parceiro para testes",
  "id_address": 1,
  "id_company": 1,
  "IdSynchronizationStatus": null,
  "created_at": "2026-03-16T10:00:00",
  "updated_at": "2026-03-16T10:00:00"
}
```

---

### 6.2 Get Business Partner by ID

| | |
|---|---|
| **Method** | `GET` |
| **URL** | `/businnespartner/read/{businnespartner_id}` |
| **Auth required** | Yes |

#### Success Response — `200 OK`

Returns the full BusinessPartner database object (same shape as create response).

#### Error Responses

**`404 Not Found`**

```json
{
  "detail": "Businnes Partner not found"
}
```

---

### 6.3 Update Business Partner

| | |
|---|---|
| **Method** | `PUT` |
| **URL** | `/businnespartner/update/{businnespartner_id}` |
| **Auth required** | Yes |

#### Request Body

Same shape as create request (full `BusinessPartnerBase`).

#### Success Response — `200 OK`

Returns the full updated BusinessPartner database object.

---

### 6.4 Delete Business Partner

| | |
|---|---|
| **Method** | `DELETE` |
| **URL** | `/businnespartner/delete/{businnespartner_id}` |
| **Auth required** | Yes |

#### Success Response — `200 OK`

Returns the deleted BusinessPartner database object.

---

### 6.5 List Business Partners

| | |
|---|---|
| **Method** | `GET` |
| **URL** | `/businnespartner/list/{data}` |
| **Auth required** | Yes |

#### Path Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `data` | `string` | Path parameter (currently unused by endpoint logic) |

#### Success Response — `200 OK`

Returns an array of BusinessPartner database objects.

---

## 7. Company

---

### 7.1 Create Company

| | |
|---|---|
| **Method** | `POST` |
| **URL** | `/company/save/` |
| **Auth required** | Yes |

#### Request Body

```json
{
  "CompanyBase": {
    "razao_social": "Nova Empresa LTDA",
    "nome_fantasia": "Nova Empresa",
    "cnpj": "11223344000155",
    "email": "nova@empresa.com",
    "phone": "1140001000",
    "id_address": null,
    "active": true
  },
  "AddressBase": {
    "cep": "01310200",
    "city": "São Paulo",
    "estate": "SP",
    "adress": "Rua Augusta",
    "number": 500,
    "neighborhood": "Consolação",
    "complement": "Apto 10"
  }
}
```

#### Success Response — `201 Created`

Returns the Company database object:

```json
{
  "id_company": 1,
  "razao_social": "Nova Empresa LTDA",
  "nome_fantasia": "Nova Empresa",
  "cnpj": "11223344000155",
  "email": "nova@empresa.com",
  "phone": "1140001000",
  "id_address": 1,
  "active": true,
  "created_at": "2026-03-16T10:00:00",
  "updated_at": "2026-03-16T10:00:00"
}
```

---

### 7.2 Get Company by ID

| | |
|---|---|
| **Method** | `GET` |
| **URL** | `/company/{company_id}` |
| **Auth required** | Yes |

#### Success Response — `200 OK`

Returns the Company database object (same shape as above).

#### Error Responses

**`404 Not Found`**

```json
{
  "detail": "Company not found"
}
```

---

### 7.3 List Companies

| | |
|---|---|
| **Method** | `GET` |
| **URL** | `/companies/` |
| **Auth required** | Yes |
| **Role required** | `superadmin` |

Returns an array of active Company database objects.

---

### 7.4 Update Company

| | |
|---|---|
| **Method** | `PUT` |
| **URL** | `/company/update/{company_id}` |
| **Auth required** | Yes |

#### Request Body

```json
{
  "razao_social": "Empresa Atualizada LTDA",
  "nome_fantasia": "Empresa Atualizada",
  "cnpj": "11223344000155",
  "email": "atualizada@empresa.com",
  "phone": "1140001000",
  "active": true
}
```

#### Success Response — `200 OK`

Returns the updated Company database object.

---

### 7.5 Delete Company

| | |
|---|---|
| **Method** | `DELETE` |
| **URL** | `/company/delete/{company_id}` |
| **Auth required** | Yes |

#### Success Response — `200 OK`

Returns the deleted Company database object.

---

### 7.6 Attach User to Company

| | |
|---|---|
| **Method** | `POST` |
| **URL** | `/company/user_to_company/` |
| **Auth required** | Yes |

#### Request Body

```json
{
  "id_company": 1,
  "id_user": 2
}
```

#### Success Response — `201 Created`

Returns the CompanyHasUser database object.

---

## 8. Authorization (Superadmin)

---

### 8.1 Create Company (via authorization)

| | |
|---|---|
| **Method** | `POST` |
| **URL** | `/companies/` |
| **Auth required** | Yes |
| **Role required** | `superadmin` |

#### Request Body

```json
{
  "razao_social": "Company Legal Name",
  "nome_fantasia": "Company Trade Name",
  "cnpj": "12345678901234",
  "email": "contact@company.com",
  "phone": "+55123456789",
  "active": true
}
```

#### Success Response — `201 Created`

```json
{
  "message": "Company created successfully",
  "company_id": 5
}
```

---

### 8.2 Create Admin User

| | |
|---|---|
| **Method** | `POST` |
| **URL** | `/users/admin/` |
| **Auth required** | Yes |
| **Role required** | `superadmin` |

#### Request Body

```json
{
  "username": "admin_user",
  "email": "admin@company.com",
  "password": "strongpass123",
  "phone": "+55123456789",
  "role": "admin",
  "company_id": 5
}
```

#### Success Response — `201 Created`

```json
{
  "message": "Admin user created successfully",
  "user_id": 25
}
```

---

### 8.3 Create Screen

| | |
|---|---|
| **Method** | `POST` |
| **URL** | `/screens/` |
| **Auth required** | Yes |
| **Role required** | `superadmin` |

#### Request Body

```json
{
  "name": "Users Screen",
  "description": "User management interface",
  "route": "/users",
  "active": true
}
```

#### Success Response — `201 Created`

```json
{
  "message": "Screen created successfully",
  "screen_id": 3
}
```

---

### 8.4 List Screens

| | |
|---|---|
| **Method** | `GET` |
| **URL** | `/screens/` |
| **Auth required** | Yes |

Returns an array of active Screen objects.

---

### 8.5 Create Permission

| | |
|---|---|
| **Method** | `POST` |
| **URL** | `/permissions/` |
| **Auth required** | Yes |
| **Role required** | `superadmin` |

#### Request Body

```json
{
  "key": "user.create",
  "name": "Create Users",
  "description": "Permission to create new users",
  "screen_id": 1,
  "active": true
}
```

#### Success Response — `201 Created`

```json
{
  "message": "Permission created successfully",
  "permission_id": 15
}
```

---

### 8.6 List Permissions

| | |
|---|---|
| **Method** | `GET` |
| **URL** | `/permissions/` |
| **Auth required** | Yes |

#### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `screen_id` | `int` | No | Filter permissions by screen |

Returns an array of active Permission objects.

---

## 9. Auxiliary Resources

All auxiliary resources follow the same CRUD pattern and require `verify_token` authentication.

### Common Response Shape

All auxiliary resources return database objects with these common fields:

```json
{
  "Id{Resource}": 1,
  "name": "Resource Name",
  "code": "RES001",
  "id_company": 1,
  "IdSynchronizationStatus": null,
  "created_at": "2026-03-16T10:00:00",
  "updated_at": "2026-03-16T10:00:00"
}
```

### Common Request Body

```json
{
  "name": "Resource Name",
  "code": "RES001",
  "id_company": 1
}
```

---

### 9.1 Branch

| Endpoint | Method | URL |
|----------|--------|-----|
| Read | `GET` | `/branch/read/{branch_id}` |
| List by company | `GET` | `/branch/list/{company_id}` |
| Create | `POST` | `/branch/create/` |
| Update | `PUT` | `/branch/update/{branch_id}` |
| Delete | `DELETE` | `/branch/delete/{branch_id}` |

Primary key field: `IdCompanyBranch`

---

### 9.2 Freight

| Endpoint | Method | URL |
|----------|--------|-----|
| Read | `GET` | `/freight/read/{freight_id}` |
| List by company | `GET` | `/freight/list/{company_id}` |
| Create | `POST` | `/freight/create/` |
| Update | `PUT` | `/freight/update/{freight_id}` |
| Delete | `DELETE` | `/freight/delete/{freight_id}` |

Primary key field: `IdCompanyFreight`

---

### 9.3 Payment Method

| Endpoint | Method | URL |
|----------|--------|-----|
| Read | `GET` | `/paymentmethod/read/{paymentmethod_id}` |
| List by company | `GET` | `/paymentmethod/list/{company_id}` |
| Create | `POST` | `/paymentmethod/create/` |
| Update | `PUT` | `/paymentmethod/update/{paymentmethod_id}` |
| Delete | `DELETE` | `/paymentmethod/delete/{paymentmethod_id}` |

Primary key field: `IdCompanyPaymentMethod`

---

### 9.4 Payment Term

| Endpoint | Method | URL |
|----------|--------|-----|
| Read | `GET` | `/paymentterm/read/{payment_term_id}` |
| List by company | `GET` | `/paymentterm/list/{company_id}` |
| Create | `POST` | `/paymentterm/create/` |
| Update | `PUT` | `/paymentterm/update/{payment_term_id}` |
| Delete | `DELETE` | `/paymentterm/delete/{payment_term_id}` |

Primary key field: `IdCompanyPaymentTerm`

---

### 9.5 Utilization

| Endpoint | Method | URL |
|----------|--------|-----|
| Read | `GET` | `/utilization/read/{utilization_id}` |
| List by company | `GET` | `/utilization/list/{company_id}` |
| Create | `POST` | `/utilization/create/` |
| Update | `PUT` | `/utilization/update/{utilization_id}` |
| Delete | `DELETE` | `/utilization/delete/{utilization_id}` |

Primary key field: `IdCompanyUtilization`

---

## Model Reference

### User (DB Response Shape)

```json
{
  "id_user": "int",
  "username": "string",
  "email": "string",
  "phone": "string | null",
  "token": "string | null",
  "role": "string (superadmin | admin | user)",
  "company_id": "int | null",
  "created_at": "datetime",
  "updated_at": "datetime",
  "active": "boolean"
}
```

### SalesOrder (List Response Shape)

```json
{
  "id_sales_order": "int",
  "redespacho": "int",
  "data_lancamento": "string (YYYY-MM-DD) | null",
  "data_entrega": "string (YYYY-MM-DD) | null",
  "discount": "float",
  "observation": "string",
  "id_company": "int",
  "id_business_partner": "int",
  "id_company_branch": "int",
  "id_company_payment_method": "int | null",
  "id_company_payment_term": "int | null",
  "id_company_freight": "int | null",
  "id_company_utilization": "int | null",
  "created_by_user_id": "int",
  "created_at": "string (datetime) | null",
  "business_partner_name": "null (not yet implemented)",
  "branch_name": "null (not yet implemented)",
  "payment_method_name": "null (not yet implemented)",
  "payment_term_name": "null (not yet implemented)",
  "freight_name": "null (not yet implemented)",
  "utilization_name": "null (not yet implemented)",
  "created_by_username": "null (not yet implemented)"
}
```

### SalesOrder (Single Read Response Shape)

```json
{
  "id_sales_order": "int",
  "redespacho": "int",
  "data_lancamento": "string (YYYY-MM-DD) | null",
  "data_entrega": "string (YYYY-MM-DD) | null",
  "discount": "float",
  "observation": "string",
  "id_company": "int",
  "id_business_partner": "int",
  "id_company_branch": "int",
  "created_by_user_id": "int"
}
```

### BusinessPartner (DB Response Shape)

```json
{
  "IdBusinessPartner": "int",
  "razao_social": "string",
  "nome_fantasia": "string",
  "cnpj": "string",
  "inscricao_estadual": "string | null",
  "inscricao_municipal": "string | null",
  "cnae": "string | null",
  "suframa": "string | null",
  "regime_especial": "int | null",
  "sugestao_limite_credito": "float | null",
  "email": "string",
  "phone": "string",
  "observation": "string | null",
  "id_address": "int | null",
  "id_company": "int | null",
  "IdSynchronizationStatus": "int | null",
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

### Company (DB Response Shape)

```json
{
  "id_company": "int",
  "razao_social": "string",
  "nome_fantasia": "string",
  "cnpj": "string",
  "email": "string",
  "phone": "string",
  "id_address": "int | null",
  "active": "boolean",
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

### Address

```json
{
  "id_address": "int",
  "cep": "string",
  "city": "string",
  "estate": "string (2-letter state code)",
  "adress": "string (street name)",
  "number": "int",
  "neighborhood": "string",
  "complement": "string | null"
}
```

---

## Not Yet Implemented

The following features are referenced in the frontend but do **not** exist in the backend yet:

| Feature | Description |
|---------|-------------|
| **Sales Order Items/Products** | `SalesOrderProductBase` Pydantic model exists but no endpoints handle product creation/reading within orders |
| **Sales Order History** | No history table, model, or endpoint exists |
| **Sales Order Redespacho** | `SalesOrderRedespachoBase` model exists but no endpoints |
| **Related name joins** | Sales order list returns `*_name` fields but all are `null` — joins not implemented |
| **Toggle user status** | No `PATCH /user/toggle-status/{id}` endpoint exists |
| **Product search** | No product endpoints exist in the backend |

---

## Payload Examples

### User Registration / Creation

```json
{
  "username": "novousuario",
  "email": "novousuario@teste.com",
  "password": "senha123456",
  "phone": "11966666666"
}
```

### Sales Order

```json
{
  "redespacho": 0,
  "data_entrega": "2026-01-20",
  "discount": 10.0,
  "observation": "Novo pedido de teste",
  "id_business_partner": 1,
  "id_company_branch": 1
}
```

### Company (with Address)

```json
{
  "CompanyBase": {
    "razao_social": "Nova Empresa LTDA",
    "nome_fantasia": "Nova Empresa",
    "cnpj": "11223344000155",
    "email": "nova@empresa.com",
    "phone": "1140001000",
    "id_address": null,
    "active": true
  },
  "AddressBase": {
    "cep": "01310200",
    "city": "São Paulo",
    "estate": "SP",
    "adress": "Rua Augusta",
    "number": 500,
    "neighborhood": "Consolação",
    "complement": "Apto 10"
  }
}
```

### Business Partner (with nested Address)

```json
{
  "razao_social": "Novo Parceiro LTDA",
  "nome_fantasia": "Novo Parceiro",
  "cnpj": "55667788000111",
  "inscricao_estadual": "111222333",
  "inscricao_municipal": "444555666",
  "cnae": "4711300",
  "suframa": "",
  "regime_especial": 0,
  "sugestao_limite_credito": 5000.0,
  "email": "novoparceiro@teste.com",
  "phone": "1150001000",
  "observation": "Novo parceiro para testes",
  "id_address": {
    "cep": "04567890",
    "city": "Rio de Janeiro",
    "estate": "RJ",
    "adress": "Rua Copacabana",
    "number": 200,
    "neighborhood": "Copacabana",
    "complement": null
  },
  "id_company": 1
}
```

### Auxiliary Resource (Branch, Freight, Payment Method, Payment Term, Utilization)

```json
{
  "name": "Resource Name",
  "code": "RES001",
  "id_company": 1
}
```
