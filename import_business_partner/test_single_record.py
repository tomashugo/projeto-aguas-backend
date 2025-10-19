#!/usr/bin/env python3
"""
Script para testar a criação de um único registro
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from import_massive import MassiveImporter
import pandas as pd
import json

def test_single_record():
    """Testa a criação de um único registro"""
    print("🧪 Testando criação de um único registro...")
    
    # Carregar dados
    df = pd.read_excel('files/file-1703067882400-692501892.xlsx')
    with open('mapping_specific.json', 'r') as f:
        mapping = json.load(f)
    
    # Usar primeira linha
    row = df.iloc[0]
    contract_id = "ce4e6b11-8506-409c-896f-0e024880f38f"  # Contract ID válido
    
    print(f"📊 Dados da linha:")
    print(f"  NOME CLIENTE: {row['NOME CLIENTE']}")
    print(f"  INSTALAÇÃO: {row['INSTALAÇÃO']}")
    print(f"  ENDEREÇO: {row['ENDEREÇO']}")
    
    # Criar importador
    importer = MassiveImporter()
    
    # Fazer autenticação
    print("\n🔐 Fazendo autenticação...")
    if not importer.authenticate():
        print("❌ Falha na autenticação")
        return False
    
    # Mapear dados do BusinessPartner
    print("\n📝 Mapeando BusinessPartner...")
    bp_data = importer.map_business_partner_data(
        row, 
        mapping["business_partner"], 
        contract_id
    )
    print(f"📋 Dados do BusinessPartner: {bp_data}")
    
    # Criar BusinessPartner
    print("\n👤 Criando BusinessPartner...")
    partner_id = importer.create_business_partner(bp_data)
    
    if partner_id:
        print(f"✅ BusinessPartner criado com ID: {partner_id}")
        
        # Mapear dados do ConsumerUnit
        print("\n📝 Mapeando ConsumerUnit...")
        cu_data = importer.map_consumer_unit_data(
            row,
            mapping["consumer_unit"],
            contract_id,
            partner_id
        )
        print(f"📋 Dados do ConsumerUnit: {cu_data}")
        
        # Criar ConsumerUnit
        print("\n🏠 Criando ConsumerUnit...")
        if importer.create_consumer_unit(cu_data):
            print("✅ ConsumerUnit criado com sucesso!")
            return True
        else:
            print("❌ Falha ao criar ConsumerUnit")
            return False
    else:
        print("❌ Falha ao criar BusinessPartner")
        return False

def main():
    print("🚀 Teste de Criação de Registro Único")
    print("=" * 50)
    
    if test_single_record():
        print("\n✅ Teste passou! A API está funcionando.")
        print("📝 Agora você pode executar a importação completa:")
        print("   ./run_import.sh <CONTRACT_ID>")
    else:
        print("\n❌ Teste falhou! Verifique os logs acima para identificar o problema.")

if __name__ == "__main__":
    main()
