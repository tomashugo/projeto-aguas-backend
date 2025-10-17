# Processador de Uploads

Este script Python processa uploads com status "waiting" e cria Orders baseadas nos dados do Excel.

## Estrutura do Projeto

```
process_uploads/
├── process_uploads.py          # Script principal
├── test_upload_with_mappings.py # Script de teste
├── requirements.txt            # Dependências Python
├── env.example                # Exemplo de configuração
├── example_field_mappings.json # Exemplo de mapeamentos
├── setup_python.sh           # Script de instalação
├── run_processor.sh          # Executa processamento
├── run_test.sh              # Executa teste
└── README_process_uploads.md # Esta documentação
```

## Funcionalidades

1. **Login na API** - Autentica usando email/senha
2. **Buscar Uploads** - Lista todos os uploads da API
3. **Filtrar por Status** - Filtra uploads com status "waiting"
4. **Ler Excel** - Abre arquivos Excel usando pandas
5. **Mapear Campos** - Usa fieldMappings para mapear colunas do Excel para campos de Order
6. **Criar Orders** - Cria Orders na API usando os dados mapeados

## Pré-requisitos

```bash
pip install requests pandas openpyxl
```

## Configuração

1. **Copie o arquivo de exemplo:**

   ```bash
   cp env.example .env
   ```

2. **Edite o arquivo `.env` com suas credenciais:**

   ```bash
   EMAIL=seu-email@exemplo.com
   PASSWORD=sua-senha
   BASE_URL=http://localhost:5050  # Opcional
   ```

3. **Instale as dependências:**
   ```bash
   ./setup_python.sh
   ```

## Como Usar

```bash
# Para processar uploads
./run_processor.sh

# Para testar configuração
./run_test.sh
```

## Estrutura do fieldMappings

O script espera que o campo `fieldMappings` tenha a seguinte estrutura:

```json
{
  "number": { "columnName": "NUMERO_OS" },
  "origin": { "columnName": "ORIGEM" },
  "note": { "columnName": "OBSERVACAO" },
  "contractId": { "columnName": "CONTRATO_ID" },
  "consumerUnitId": { "columnName": "UNIDADE_ID" },
  "serviceTypeId": { "columnName": "TIPO_SERVICO_ID" },
  "statusId": { "columnName": "STATUS_ID" },
  "closedAt": { "columnName": "DATA_FECHAMENTO" }
}
```

## Exemplo de Execução

```
🚀 Iniciando processamento de uploads...
✅ Login realizado com sucesso!
📋 Encontrados 5 uploads
⏳ Encontrados 2 uploads com status 'waiting'

🔄 Processando upload: planilha_os.xlsx
📊 Excel lido com sucesso: 10 linhas, 8 colunas
📋 Colunas disponíveis: ['NUMERO_OS', 'ORIGEM', 'OBSERVACAO', 'CONTRATO_ID', 'UNIDADE_ID', 'TIPO_SERVICO_ID', 'STATUS_ID', 'DATA_FECHAMENTO']
🗺️ Field mappings encontrados: {'number': {'columnName': 'NUMERO_OS'}, 'origin': {'columnName': 'ORIGEM'}, ...}
  📝 number <- NUMERO_OS: OS-001
  📝 origin <- ORIGEM: Web
  📝 note <- OBSERVACAO: Ordem de teste
  📝 contractId <- CONTRATO_ID: 123e4567-e89b-12d3-a456-426614174000
📋 Order 1 mapeada: {'number': 'OS-001', 'origin': 'Web', 'note': 'Ordem de teste', 'contractId': '123e4567-e89b-12d3-a456-426614174000'}
✅ Order criada com sucesso: 456e7890-e89b-12d3-a456-426614174001
✅ 1/1 Orders criadas com sucesso

🎉 Processamento concluído: 1/1 uploads processados com sucesso
```

## Tratamento de Erros

- ✅ Verifica se o arquivo Excel existe
- ✅ Valida se fieldMappings está presente
- ✅ Trata valores NaN do Excel como None
- ✅ Gera número de OS automático se não mapeado
- ✅ Mostra erros detalhados para debug

## Campos Obrigatórios

- `number`: Número da OS (gerado automaticamente se não mapeado)
- `contractId`: ID do contrato (obrigatório)

## Campos Opcionais

- `origin`: Origem da OS
- `note`: Observações
- `consumerUnitId`: ID da unidade consumidora
- `serviceTypeId`: ID do tipo de serviço
- `statusId`: ID do status
- `closedAt`: Data de fechamento
- `attachments`: Lista de anexos
