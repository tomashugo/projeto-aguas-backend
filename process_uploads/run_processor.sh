#!/bin/bash

echo "🐍 Executando processador de uploads..."

# Navega para o diretório do script
cd "$(dirname "$0")"

# Define o caminho do ambiente virtual
VENV_PATH="../venv"

# Verifica se o ambiente virtual existe, se não, cria
if [ ! -d "$VENV_PATH" ]; then
    echo "📦 Ambiente virtual não encontrado. Criando..."
    
    # Verifica se Python está instalado
    if ! command -v python3 &> /dev/null; then
        echo "❌ Python3 não encontrado. Instale Python3 primeiro."
        exit 1
    fi
    
    # Cria o ambiente virtual
    python3 -m venv "$VENV_PATH"
    
    # Ativa o ambiente virtual
    source "$VENV_PATH/bin/activate"
    
    # Instala dependências
    echo "📦 Instalando dependências..."
    pip install -q -r requirements.txt
    
    echo "✅ Ambiente virtual criado e configurado!"
else
    # Ativa o ambiente virtual existente
    source "$VENV_PATH/bin/activate"
fi

# Verifica se o ambiente virtual está ativo
if [[ "$VIRTUAL_ENV" != "" ]]; then
    echo "✅ Ambiente virtual ativado: $VIRTUAL_ENV"
else
    echo "❌ Erro: Ambiente virtual não foi ativado"
    exit 1
fi

# Executa o script
python3 process_uploads.py

echo "✅ Processamento concluído!"
