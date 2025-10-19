# Importação Massiva de BusinessPartners e ConsumerUnits

Este script permite a importação massiva de BusinessPartners e ConsumerUnits através dos endpoints da API, lendo dados de um arquivo Excel.

## Pré-requisitos

1. Python 3.7+
2. Dependências Python instaladas
3. API rodando e acessível na porta 5050
4. Arquivo Excel com os dados
5. Arquivo de mapeamento JSON
6. Arquivo .env com credenciais de autenticação

## Instalação

```bash
# Instalar dependências
pip install -r requirements.txt
```

## Configuração

### 1. Arquivo de Credenciais (.env)

Crie um arquivo `.env` na pasta `import_business_partner` com suas credenciais:

```bash
# Copiar arquivo de exemplo
cp env.example .env

# Editar com suas credenciais
nano .env
```

Conteúdo do arquivo `.env`:

```
EMAIL=seu-email@exemplo.com
PASSWORD=sua-senha
```

### 2. Arquivo de Mapeamento JSON

Crie um arquivo JSON que mapeia as colunas do Excel para os campos das entidades:

```json
{
  "business_partner": {
    "name": "nome_da_coluna_com_nome",
    "cpf": "nome_da_coluna_com_cpf",
    "cnpj": "nome_da_coluna_com_cnpj",
    "birthDate": "nome_da_coluna_com_data_nascimento",
    "address": "nome_da_coluna_com_endereco",
    "cep": "nome_da_coluna_com_cep",
    "email": "nome_da_coluna_com_email",
    "phone": "nome_da_coluna_com_telefone"
  },
  "consumer_unit": {
    "installation": "nome_da_coluna_com_instalacao",
    "address": "nome_da_coluna_com_endereco_unidade",
    "cep": "nome_da_coluna_com_cep_unidade",
    "latitude": "nome_da_coluna_com_latitude",
    "longitude": "nome_da_coluna_com_longitude",
    "meter": "nome_da_coluna_com_medidor"
  }
}
```

### 3. Arquivo Excel

O arquivo Excel deve conter as colunas especificadas no mapeamento JSON.

## Uso

```bash
python import_massive.py <arquivo_excel> <contract_id> <arquivo_mapeamento> [--api-url URL]
```

### Parâmetros

- `arquivo_excel`: Caminho para o arquivo Excel com os dados
- `contract_id`: ID do contrato (usado em todas as criações)
- `arquivo_mapeamento`: Caminho para o arquivo JSON de mapeamento
- `--api-url`: URL base da API (opcional, padrão: http://localhost:5050)

### Exemplos

```bash
# Uso básico
python import_massive.py files/dados.xlsx 123e4567-e89b-12d3-a456-426614174000 mapping.json

# Com URL customizada da API
python import_massive.py files/dados.xlsx 123e4567-e89b-12d3-a456-426614174000 mapping.json --api-url http://localhost:5050
```

## Funcionamento

1. **Autenticação**: O script faz login na API usando as credenciais do arquivo .env
2. **Carregamento**: O script carrega o arquivo Excel e o arquivo de mapeamento
3. **Validação**: Verifica se todas as colunas do mapeamento existem no Excel
4. **Processamento**: Para cada linha do Excel:
   - Cria um BusinessPartner usando os dados mapeados
   - Se o BusinessPartner for criado com sucesso, cria um ConsumerUnit associado
5. **Relatório**: Exibe estatísticas de sucesso e erros

## Campos Suportados

### BusinessPartner

- `name`: Nome do parceiro de negócio
- `cpf`: CPF (opcional)
- `cnpj`: CNPJ (opcional)
- `birthDate`: Data de nascimento (formato: YYYY-MM-DD ou DD/MM/YYYY)
- `address`: Endereço
- `cep`: CEP
- `email`: Email
- `phone`: Telefone

### ConsumerUnit

- `installation`: Código da instalação
- `address`: Endereço da unidade
- `cep`: CEP da unidade
- `latitude`: Latitude (número)
- `longitude`: Longitude (número)
- `meter`: Código do medidor

## Tratamento de Erros

- Campos obrigatórios ausentes são reportados
- Datas em formato inválido são reportadas
- Valores numéricos inválidos são reportados
- Erros de conexão com a API são reportados
- O script continua processando mesmo com erros individuais

## Logs

O script exibe logs detalhados durante a execução:

- ✅ Sucessos
- ❌ Erros
- ⚠️ Avisos
- 📊 Estatísticas finais

## Testes

### Teste Geral

```bash
python test_import.py
```

Testa o mapeamento de dados e validação de colunas.

### Teste de Autenticação

```bash
python test_auth.py
```

Testa especificamente a autenticação com a API usando as credenciais do arquivo `.env`.

## Limitações

- Requer que a API esteja rodando e acessível
- Campos de data devem estar em formato reconhecível
- Campos numéricos (latitude/longitude) devem ser números válidos
- O script não faz rollback em caso de erro parcial
