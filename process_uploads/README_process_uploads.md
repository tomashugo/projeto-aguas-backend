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
├── logs/                     # Diretório de logs
│   ├── README_logs.md       # Documentação do sistema de logs
│   └── {upload_id}_{timestamp}.log # Logs individuais
└── README_process_uploads.md # Esta documentação
```

## Funcionalidades

1. **Login na API** - Autentica usando email/senha
2. **Buscar Uploads** - Lista todos os uploads da API
3. **Filtrar por Status** - Filtra uploads com status "waiting"
4. **Ler Excel** - Abre arquivos Excel usando pandas
5. **Mapear Campos** - Usa fieldMappings para mapear colunas do Excel para campos de Order
6. **Verificar Duplicatas** - Verifica se a ordem já existe antes de criar
7. **Buscar Service Type** - Busca automaticamente o ID do service type pelo nome
8. **Buscar Consumer Unit** - Busca automaticamente o ID da consumer unit pela instalação
9. **Criar Orders** - Cria Orders na API apenas se todos os pré-requisitos forem atendidos
10. **Relatório Final** - Gera relatório detalhado de sucessos e falhas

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
  "serviceTypeName": { "columnName": "TIPO_SERVICO_NOME" },
  "installation": { "columnName": "INSTALACAO" },
  "statusId": { "columnName": "STATUS_ID" },
  "closedAt": { "columnName": "DATA_FECHAMENTO" }
}
```

### Campos Obrigatórios

- `number`: Número da OS (gerado automaticamente se não mapeado)
- `contractId`: ID do contrato (obtido automaticamente do upload)

### Campos para Busca Automática

- `serviceTypeName`: Nome do tipo de serviço (para busca automática do ID)
- `installation`: Número da instalação (para busca automática do consumer unit ID)

### Campos Opcionais

- `origin`: Origem da OS
- `note`: Observações
- `statusId`: ID do status
- `closedAt`: Data de fechamento
- `attachments`: Lista de anexos

## Exemplo de Execução

```
🚀 Iniciando processamento de uploads...
✅ Login realizado com sucesso!
📋 Encontrados 5 uploads
⏳ Encontrados 2 uploads com status 'waiting'

🔄 Processando upload: planilha_os.xlsx
📊 Excel lido com sucesso: 10 linhas, 8 colunas
📋 Colunas disponíveis: ['NUMERO_OS', 'ORIGEM', 'OBSERVACAO', 'CONTRATO_ID', 'TIPO_SERVICO_NOME', 'INSTALACAO', 'STATUS_ID', 'DATA_FECHAMENTO']
🗺️ Field mappings encontrados: {'number': {'columnName': 'NUMERO_OS'}, 'origin': {'columnName': 'ORIGEM'}, ...}

📋 Processando Order 1/3: OS-001
✅ Order OS-001 não existe, pode ser criada
✅ Service Type encontrado: Manutenção -> 456e7890-e89b-12d3-a456-426614174001
✅ Consumer Unit encontrada: 123456 -> 789e0123-e89b-12d3-a456-426614174002
✅ Order criada com sucesso: abc12345-e89b-12d3-a456-426614174003

📋 Processando Order 2/3: OS-002
⚠️ Order OS-002 já existe no contrato 123e4567-e89b-12d3-a456-426614174000
⏭️ Order OS-002 já existe, pulando...

📋 Processando Order 3/3: OS-003
✅ Order OS-003 não existe, pode ser criada
❌ Service Type não encontrado: Reparo
❌ Consumer Unit não encontrada: 789012

============================================================
📊 RELATÓRIO FINAL DO PROCESSAMENTO
============================================================
📋 Total de Orders processadas: 3
✅ Orders criadas com sucesso: 1
⏭️ Orders puladas: 2
❌ Orders com erro: 2

🔍 DETALHES DOS ERROS:
----------------------------------------
1. Order: OS-002
   Motivo: Order já existe
   Detalhes: Order OS-002 já existe no contrato 123e4567-e89b-12d3-a456-426614174000

2. Order: OS-003
   Motivo: Service Type não encontrado
   Detalhes: Service Type 'Reparo' não encontrado no contrato 123e4567-e89b-12d3-a456-426614174000

📈 RESUMO POR MOTIVO DE ERRO:
----------------------------------------
• Order já existe: 1 orders
• Service Type não encontrado: 1 orders
============================================================

🎉 Processamento concluído: 1/1 uploads processados com sucesso
```

## Tratamento de Erros

- ✅ Verifica se o arquivo Excel existe
- ✅ Valida se fieldMappings está presente
- ✅ Trata valores NaN do Excel como None
- ✅ Gera número de OS automático se não mapeado
- ✅ Verifica se a ordem já existe antes de criar
- ✅ Valida se service type existe antes de criar
- ✅ Valida se consumer unit existe antes de criar
- ✅ Gera relatório detalhado de sucessos e falhas
- ✅ Mostra erros detalhados para debug
- ✅ Sistema de logging completo com arquivos individuais por upload

## Sistema de Logging

O script gera logs detalhados para cada upload processado:

### Características

- **Logs individuais**: Cada upload gera um arquivo de log separado
- **Dupla saída**: Mantém saída no console e salva em arquivo
- **Timestamp automático**: Nome do arquivo inclui data/hora de processamento
- **Formato**: `{upload_id}_{YYYYMMDD_HHMMSS}.log`

### Localização

- Diretório: `process_uploads/logs/`
- Documentação: `process_uploads/logs/README_logs.md`

### Conteúdo dos Logs

- Informações de inicialização e configuração
- Processamento detalhado de cada order
- Validações e resultados de cada etapa
- Relatório final completo com estatísticas

## Fluxo de Processamento

1. **Verificação de Duplicatas**: Verifica se a ordem já existe usando `/load-order-by-number-and-contract-id`
2. **Busca de Service Type**: Se `serviceTypeName` estiver mapeado, busca o ID usando `/load-service-type-by-name-and-contract-id`
3. **Busca de Consumer Unit**: Se `installation` estiver mapeado, busca o ID usando `/load-consumer-unit-by-installation-and-contract-id`
4. **Criação da Ordem**: Só cria a ordem se todos os pré-requisitos forem atendidos
5. **Relatório Final**: Gera relatório detalhado com estatísticas e motivos de falha
