#!/bin/bash

echo "🧪 Executando teste de upload com mappings..."

# Navega para o diretório do script
cd "$(dirname "$0")"

# Ativa o ambiente virtual
source ../venv/bin/activate

# Verifica se o ambiente virtual está ativo
if [[ "$VIRTUAL_ENV" != "" ]]; then
    echo "✅ Ambiente virtual ativado: $VIRTUAL_ENV"
else
    echo "❌ Erro: Ambiente virtual não foi ativado"
    exit 1
fi

# Executa o script de teste
python3 test_upload_with_mappings.py

echo "✅ Teste concluído!"
