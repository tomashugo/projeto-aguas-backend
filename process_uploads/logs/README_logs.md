# Sistema de Logs - Process Uploads

## Descrição

Este diretório contém os logs gerados pelo script `process_uploads.py` durante o processamento de uploads.

## Estrutura dos Logs

### Nomenclatura dos Arquivos

Os arquivos de log seguem o padrão:

```
{upload_id}_{timestamp}.log
```

Onde:

- `upload_id`: ID único do upload obtido do endpoint `/api/list-uploads`
- `timestamp`: Data e hora no formato `YYYYMMDD_HHMMSS`

### Exemplo

```
68f553fe31aa12cbacfe9090_20251019_194757.log
```

## Conteúdo dos Logs

Cada arquivo de log contém:

1. **Informações de Inicialização**

   - Data/hora de início do processamento
   - ID do upload sendo processado
   - Configurações do processamento

2. **Processamento do Excel**

   - Número de linhas e colunas lidas
   - Colunas disponíveis no arquivo
   - Mapeamento de campos configurado

3. **Processamento de Cada Order**

   - Número da order sendo processada
   - Validações realizadas
   - Resultado de cada validação (sucesso/erro)
   - Detalhes de erros encontrados

4. **Relatório Final**
   - Total de orders processadas
   - Orders criadas com sucesso
   - Orders puladas
   - Orders com erro
   - Resumo por motivo de erro

## Funcionalidades do Sistema de Log

### Dupla Saída

- **Console**: Mantém a saída no terminal para acompanhamento em tempo real
- **Arquivo**: Salva toda a saída em arquivo para consulta posterior

### Logs por Upload

- Cada upload gera um arquivo de log separado
- Facilita o rastreamento de problemas específicos
- Permite análise individual de cada processamento

### Timestamp Automático

- Cada log é identificado com data e hora de criação
- Evita conflitos de nomes de arquivo
- Facilita a organização cronológica

## Como Usar

### Visualizar Logs

```bash
# Listar todos os logs
ls -la logs/

# Ver o início de um log específico
head -50 logs/{nome_do_arquivo}.log

# Ver o final de um log específico
tail -50 logs/{nome_do_arquivo}.log

# Buscar por um termo específico
grep "Order criada com sucesso" logs/{nome_do_arquivo}.log
```

### Análise de Logs

```bash
# Contar quantas orders foram criadas com sucesso
grep -c "Order criada com sucesso" logs/{nome_do_arquivo}.log

# Ver todas as orders que falharam por "Service Type não encontrado"
grep "Service Type não encontrado" logs/{nome_do_arquivo}.log

# Ver o relatório final
grep -A 20 "RELATÓRIO FINAL" logs/{nome_do_arquivo}.log
```

## Manutenção

### Limpeza de Logs Antigos

```bash
# Remover logs com mais de 30 dias
find logs/ -name "*.log" -mtime +30 -delete

# Remover logs com mais de 7 dias (mais conservador)
find logs/ -name "*.log" -mtime +7 -delete
```

### Backup de Logs

```bash
# Criar backup de todos os logs
tar -czf logs_backup_$(date +%Y%m%d).tar.gz logs/

# Restaurar backup
tar -xzf logs_backup_YYYYMMDD.tar.gz
```

## Estrutura de Diretórios

```
process_uploads/
├── logs/                          # Diretório de logs
│   ├── README_logs.md            # Este arquivo
│   ├── {upload_id}_{timestamp}.log # Logs individuais
│   └── ...
├── process_uploads.py            # Script principal
├── run_processor.sh              # Script de execução
└── ...
```

## Troubleshooting

### Log não está sendo criado

- Verifique se o diretório `logs/` existe
- Verifique as permissões de escrita no diretório
- Verifique se o upload possui um ID válido

### Log incompleto

- Verifique se o processamento foi interrompido
- Verifique se há espaço em disco suficiente
- Verifique se o arquivo não foi corrompido

### Log muito grande

- Use comandos como `head`, `tail` ou `grep` para visualizar partes específicas
- Considere implementar rotação de logs para arquivos muito grandes
- Use ferramentas como `less` para navegar em arquivos grandes
