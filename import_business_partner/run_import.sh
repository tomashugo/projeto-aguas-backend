#!/bin/bash

# Script para executar a importação massiva
# Uso: ./run_import.sh <CONTRACT_ID>

if [ $# -eq 0 ]; then
    echo "❌ Uso: ./run_import.sh <CONTRACT_ID>"
    echo "Exemplo: ./run_import.sh 123e4567-e89b-12d3-a456-426614174000"
    exit 1
fi

CONTRACT_ID=$1
EXCEL_FILE="files/file-1703067882400-692501892-com-lat-lng.xlsx"
MAPPING_FILE="mapping_specific.json"
API_URL="http://localhost:5050"

echo "🚀 Iniciando importação massiva..."
echo "📁 Arquivo: $EXCEL_FILE"
echo "🆔 Contract ID: $CONTRACT_ID"
echo "🗂️  Mapeamento: $MAPPING_FILE"
echo "🌐 API URL: $API_URL"
echo ""

# Ativar ambiente virtual e executar
source ../venv/bin/activate
python import_massive.py "$EXCEL_FILE" "$CONTRACT_ID" "$MAPPING_FILE" --api-url "$API_URL"
