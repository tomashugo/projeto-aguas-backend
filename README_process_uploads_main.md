# Processador de Uploads - Organização

Todos os arquivos relacionados ao processamento de uploads foram organizados na pasta `process_uploads/`.

## 📁 Estrutura

```
backend-aguas/
├── process_uploads/           # 📂 Pasta com todos os scripts Python
│   ├── process_uploads.py    # 🐍 Script principal
│   ├── test_upload_with_mappings.py
│   ├── requirements.txt
│   ├── env.example
│   ├── example_field_mappings.json
│   ├── setup_python.sh
│   ├── run_processor.sh
│   ├── run_test.sh
│   └── README_process_uploads.md
├── venv/                     # 🐍 Ambiente virtual Python
└── ... (outros arquivos do projeto)
```

## 🚀 Como Usar

```bash
# Navegue para a pasta
cd process_uploads/

# Configure o ambiente
./setup_python.sh

# Configure suas credenciais
cp env.example .env
nano .env

# Execute o processamento
./run_processor.sh

# Ou teste a configuração
./run_test.sh
```

## 📚 Documentação

Para instruções detalhadas, consulte:

- `process_uploads/README_process_uploads.md` - Documentação completa
- `process_uploads/env.example` - Exemplo de configuração
- `process_uploads/example_field_mappings.json` - Exemplo de mapeamentos
