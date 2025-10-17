#!/usr/bin/env python3
"""
Script de exemplo para testar upload com fieldMappings.
"""

import requests
import json
import os
from dotenv import load_dotenv

# Carrega variáveis do arquivo .env
load_dotenv()

def test_upload_with_mappings():
    """Testa upload com fieldMappings."""
    
    # Configurações
    base_url = "http://localhost:5050"
    
    # 1. Login
    print("🔐 Fazendo login...")
    
    # Lê credenciais do arquivo .env
    email = os.getenv("EMAIL")
    password = os.getenv("PASSWORD")
    
    if not email or not password:
        print("❌ EMAIL e PASSWORD devem estar definidos no arquivo .env")
        return
    
    login_response = requests.post(
        f"{base_url}/api/login",
        json={"email": email, "password": password}
    )
    
    if login_response.status_code != 200:
        print(f"❌ Erro no login: {login_response.text}")
        return
    
    token = login_response.json().get("accessToken")
    print("✅ Login realizado com sucesso!")
    
    # 2. Preparar fieldMappings
    field_mappings = {
        "number": {"columnName": "NUMERO_OS"},
        "origin": {"columnName": "ORIGEM"},
        "note": {"columnName": "OBSERVACAO"},
        "contractId": {"columnName": "CONTRATO_ID"},
        "consumerUnitId": {"columnName": "UNIDADE_ID"},
        "serviceTypeId": {"columnName": "TIPO_SERVICO_ID"},
        "statusId": {"columnName": "STATUS_ID"},
        "closedAt": {"columnName": "DATA_FECHAMENTO"}
    }
    
    # 3. Fazer upload (simulado - você precisará de um arquivo Excel real)
    print("📤 Fazendo upload...")
    
    # Exemplo de como fazer upload com fieldMappings
    upload_data = {
        "contractId": "123e4567-e89b-12d3-a456-426614174000",
        "origin": "web",
        "fieldMappings": json.dumps(field_mappings)  # Serializa como string JSON
    }
    
    # Em um caso real, você faria:
    # files = {"file": open("seu_arquivo.xlsx", "rb")}
    # response = requests.post(
    #     f"{base_url}/api/upload",
    #     files=files,
    #     data=upload_data,
    #     headers={"Authorization": f"Bearer {token}"}
    # )
    
    print("📋 Field mappings configurados:")
    for field, mapping in field_mappings.items():
        print(f"  {field}: {mapping['columnName']}")
    
    print("\n✅ Configuração de teste concluída!")
    print("💡 Para testar completamente, execute o script process_uploads.py")

if __name__ == "__main__":
    test_upload_with_mappings()
