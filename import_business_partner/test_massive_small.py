#!/usr/bin/env python3
"""
Script para testar importação massiva com poucas linhas
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from import_massive import MassiveImporter
import pandas as pd
import json

def test_massive_import():
    """Testa importação massiva com poucas linhas"""
    print("🧪 Testando importação massiva com 3 linhas...")
    
    # Carregar dados
    df = pd.read_excel('files/file-1703067882400-692501892.xlsx')
    with open('mapping_specific.json', 'r') as f:
        mapping = json.load(f)
    
    # Usar apenas as primeiras 3 linhas
    df_small = df.head(3)
    contract_id = "ce4e6b11-8506-409c-896f-0e024880f38f"
    
    print(f"📊 Processando {len(df_small)} registros...")
    
    # Criar importador
    importer = MassiveImporter()
    
    # Fazer autenticação
    if not importer.authenticate():
        print("❌ Falha na autenticação")
        return False
    
    # Processar cada linha
    business_partners_created = 0
    consumer_units_created = 0
    errors = 0
    
    for index, row in df_small.iterrows():
        print(f"\n📝 Processando linha {index + 1}/{len(df_small)}")
        
        try:
            # Criar BusinessPartner
            bp_data = importer.map_business_partner_data(
                row, 
                mapping["business_partner"], 
                contract_id
            )
            
            print(f"👤 Criando BusinessPartner: {bp_data.get('name', 'N/A')}")
            partner_id = importer.create_business_partner(bp_data)
            
            if partner_id:
                business_partners_created += 1
                print(f"✅ BusinessPartner criado com ID: {partner_id}")
                
                # Verificar se ConsumerUnit já existe
                cu_data = importer.map_consumer_unit_data(
                    row,
                    mapping["consumer_unit"],
                    contract_id,
                    partner_id
                )
                
                installation = cu_data.get('installation')
                if installation:
                    print(f"🔍 Verificando se instalação {installation} já existe...")
                    existing_cu = importer.check_consumer_unit_exists(installation, contract_id)
                    
                    if existing_cu:
                        print(f"📝 ConsumerUnit já existe, editando com novo BusinessPartner...")
                        if importer.edit_consumer_unit(existing_cu['id'], cu_data):
                            consumer_units_created += 1
                            print(f"✅ ConsumerUnit editado com sucesso")
                        else:
                            errors += 1
                    else:
                        print(f"🏠 Criando novo ConsumerUnit: {installation}")
                        if importer.create_consumer_unit(cu_data):
                            consumer_units_created += 1
                            print(f"✅ ConsumerUnit criado com sucesso")
                        else:
                            errors += 1
                else:
                    print(f"⚠️  Instalação não encontrada, pulando ConsumerUnit")
                    errors += 1
            else:
                errors += 1
                print(f"❌ Falha ao criar BusinessPartner")
                
        except Exception as e:
            errors += 1
            print(f"❌ Erro ao processar linha {index + 1}: {e}")
    
    # Resumo
    print("\n" + "=" * 50)
    print("📊 RESUMO DA IMPORTAÇÃO")
    print("=" * 50)
    print(f"✅ BusinessPartners criados: {business_partners_created}")
    print(f"✅ ConsumerUnits criados: {consumer_units_created}")
    print(f"❌ Erros: {errors}")
    
    return business_partners_created > 0

def main():
    print("🚀 Teste de Importação Massiva (3 linhas)")
    print("=" * 50)
    
    if test_massive_import():
        print("\n✅ Teste passou! A importação massiva está funcionando.")
        print("📝 Agora você pode executar a importação completa:")
        print("   ./run_import.sh ce4e6b11-8506-409c-896f-0e024880f38f")
    else:
        print("\n❌ Teste falhou! Verifique os logs acima.")

if __name__ == "__main__":
    main()
