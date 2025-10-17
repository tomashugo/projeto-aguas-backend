#!/bin/bash

echo "🐍 Configurando ambiente Python para processamento de uploads..."

# Navega para o diretório do script
cd "$(dirname "$0")"

# Verifica se Python está instalado
if ! command -v python3 &> /dev/null; then
    echo "❌ Python3 não encontrado. Instale Python3 primeiro."
    exit 1
fi

# Verifica se pip está instalado
if ! command -v pip3 &> /dev/null; then
    echo "❌ pip3 não encontrado. Instale pip3 primeiro."
    exit 1
fi

# Cria ambiente virtual no diretório pai
echo "📦 Criando ambiente virtual..."
python3 -m venv ../venv

# Ativa ambiente virtual
source ../venv/bin/activate

# Instala dependências
echo "📦 Instalando dependências Python..."
pip install -r requirements.txt

# Verifica instalação
echo "✅ Verificando instalação..."
python3 -c "import requests, pandas, openpyxl; print('✅ Todas as dependências instaladas com sucesso!')"

echo ""
echo "🎉 Configuração concluída!"
echo ""
echo "📋 Próximos passos:"
echo "1. Edite as credenciais no arquivo process_uploads.py"
echo "2. Execute: python3 process_uploads.py"
echo ""
echo "📚 Documentação: README_process_uploads.md"
