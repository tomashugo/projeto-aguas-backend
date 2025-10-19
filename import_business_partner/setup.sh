#!/bin/bash

# Script de configuração inicial para importação massiva

echo "🚀 Configurando ambiente para importação massiva..."

# Verificar se o ambiente virtual existe
if [ ! -d "../venv" ]; then
    echo "❌ Ambiente virtual não encontrado. Execute 'python3 -m venv venv' primeiro."
    exit 1
fi

# Ativar ambiente virtual e instalar dependências
echo "📦 Instalando dependências..."
source ../venv/bin/activate
pip install -r requirements.txt

# Criar arquivo .env se não existir
if [ ! -f ".env" ]; then
    echo "📝 Criando arquivo .env..."
    cp env.example .env
    echo "✅ Arquivo .env criado. Edite com suas credenciais:"
    echo "   nano .env"
else
    echo "✅ Arquivo .env já existe"
fi

# Dar permissão de execução aos scripts
chmod +x run_import.sh
chmod +x import_massive.py

echo ""
echo "🎉 Configuração concluída!"
echo ""
echo "📋 Próximos passos:"
echo "1. Edite o arquivo .env com suas credenciais:"
echo "   nano .env"
echo ""
echo "2. Teste a configuração:"
echo "   python test_import.py"
echo ""
echo "3. Execute a importação:"
echo "   ./run_import.sh <CONTRACT_ID>"
echo "   ou"
echo "   python import_massive.py files/file-1703067882400-692501892.xlsx <CONTRACT_ID> mapping_specific.json"
