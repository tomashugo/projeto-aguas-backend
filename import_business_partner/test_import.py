#!/usr/bin/env python3
"""
Script de teste para verificar se o import_massive.py funciona corretamente
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from import_massive import MassiveImporter
import pandas as pd
import json

def test_mapping_validation():
    """Testa se o mapeamento está correto"""
    print("🧪 Testando validação de mapeamento...")
    
    # Carregar dados do Excel
    df = pd.read_excel('files/file-1703067882400-692501892.xlsx')
    print(f"✅ Excel carregado com {len(df)} registros")
    print(f"📋 Colunas disponíveis: {list(df.columns)}")
    
    # Carregar mapeamento
    with open('mapping_specific.json', 'r') as f:
        mapping = json.load(f)
    
    # Verificar se as colunas do mapeamento existem
    all_columns = set()
    for entity_mapping in mapping.values():
        for column in entity_mapping.values():
            if column is not None:
                all_columns.add(column)
    
    missing_columns = all_columns - set(df.columns)
    if missing_columns:
        print(f"❌ Colunas não encontradas: {missing_columns}")
        return False
    else:
        print("✅ Todas as colunas do mapeamento existem no Excel")
        return True

def test_data_mapping():
    """Testa o mapeamento de dados"""
    print("\n🧪 Testando mapeamento de dados...")
    
    # Carregar dados
    df = pd.read_excel('files/file-1703067882400-692501892.xlsx')
    with open('mapping_specific.json', 'r') as f:
        mapping = json.load(f)
    
    # Testar mapeamento de uma linha
    importer = MassiveImporter()
    contract_id = "test-contract-123"
    
    # Testar autenticação (sem fazer login real)
    print("🔐 Testando configuração de autenticação...")
    print("⚠️  Nota: Para teste completo, configure o arquivo .env com credenciais válidas")
    
    # Pegar primeira linha
    row = df.iloc[0]
    
    # Testar mapeamento do BusinessPartner
    bp_data = importer.map_business_partner_data(
        row, 
        mapping["business_partner"], 
        contract_id
    )
    
    print(f"📊 BusinessPartner mapeado:")
    for key, value in bp_data.items():
        print(f"  {key}: {value}")
    
    # Testar mapeamento do ConsumerUnit (simulando partner_id)
    partner_id = "test-partner-123"
    cu_data = importer.map_consumer_unit_data(
        row,
        mapping["consumer_unit"],
        contract_id,
        partner_id
    )
    
    print(f"\n📊 ConsumerUnit mapeado:")
    for key, value in cu_data.items():
        print(f"  {key}: {value}")
    
    return True

def main():
    print("🚀 Iniciando testes do script de importação...")
    print("=" * 50)
    
    # Teste 1: Validação de mapeamento
    if not test_mapping_validation():
        print("❌ Teste de validação falhou")
        return
    
    # Teste 2: Mapeamento de dados
    if not test_data_mapping():
        print("❌ Teste de mapeamento falhou")
        return
    
    print("\n✅ Todos os testes passaram!")
    print("\n📝 Para executar a importação real:")
    print("1. Configure o arquivo .env com suas credenciais:")
    print("   cp env.example .env")
    print("   nano .env")
    print("2. Execute a importação:")
    print("   python import_massive.py files/file-1703067882400-692501892.xlsx <CONTRACT_ID> mapping_specific.json")
    print("   ou use: ./run_import.sh <CONTRACT_ID>")

if __name__ == "__main__":
    main()
