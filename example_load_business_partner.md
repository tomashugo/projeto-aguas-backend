# Endpoint: Load Business Partner by Name and Contract ID

## Rota

```
PUT /api/load-business-partner-by-name-and-contract-id
```

## Descrição

Busca um business partner específico pelo nome e contractId.

## Body da Requisição

```json
{
  "name": "Nome do Business Partner",
  "contractId": "uuid-do-contrato"
}
```

## Parâmetros do Body

- `name` (string): Nome do business partner (pode conter espaços e caracteres especiais)
- `contractId` (string): ID do contrato (UUID)

## Headers

- `Authorization: Bearer <token>`

## Exemplo de Uso

### cURL

```bash
curl -X PUT "http://localhost:5050/api/load-business-partner-by-name-and-contract-id" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "João Silva & Associados",
    "contractId": "123e4567-e89b-12d3-a456-426614174000"
  }'
```

### JavaScript/Fetch

```javascript
const response = await fetch(
  "http://localhost:5050/api/load-business-partner-by-name-and-contract-id",
  {
    method: "PUT",
    headers: {
      Authorization: "Bearer YOUR_TOKEN",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: "João Silva & Associados",
      contractId: "123e4567-e89b-12d3-a456-426614174000",
    }),
  }
);

const data = await response.json();
console.log(data);
```

## Respostas

### Sucesso (200)

```json
{
  "businessPartner": {
    "id": "456e7890-e89b-12d3-a456-426614174001",
    "name": "João Silva",
    "cnpj": "12.345.678/0001-90",
    "cpf": null,
    "email": "joao@exemplo.com",
    "address": "Rua das Flores, 123",
    "cep": "12345-678",
    "birthDate": "1990-01-01T00:00:00.000Z",
    "phone": "(11) 99999-9999",
    "contractId": "123e4567-e89b-12d3-a456-426614174000",
    "contract": {
      "contractor": "Empresa ABC",
      "number": "CT-001"
    },
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### Business Partner não encontrado (404)

```json
{
  "msg": "Business partner not found"
}
```

### Parâmetros obrigatórios ausentes (400)

```json
{
  "msg": "Name and contractId are required"
}
```

### Token inválido (401)

```json
{
  "msg": "Token inválido/expirado"
}
```

## Notas

- O nome deve ser exato (case-sensitive)
- O contractId deve ser um UUID válido
- Retorna apenas o primeiro business partner encontrado com o nome e contractId especificados
- Inclui informações do contrato relacionado
- Suporta nomes com espaços e caracteres especiais (como &, ç, ã, etc.)
- Usa PUT com body JSON para melhor compatibilidade com caracteres especiais
