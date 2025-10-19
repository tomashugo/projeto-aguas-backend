#!/usr/bin/env python3
"""
Script para encontrar um contractId válido ou criar um contrato de teste
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from import_massive import MassiveImporter
import requests
import json

def find_valid_contract():
    """Encontra um contractId válido ou cria um contrato de teste"""
    print("🔍 Procurando contratos válidos...")
    
    # Criar importador
    importer = MassiveImporter()
    
    # Fazer autenticação
    print("🔐 Fazendo autenticação...")
    if not importer.authenticate():
        print("❌ Falha na autenticação")
        return None
    
    # Listar contratos existentes
    print("📋 Listando contratos existentes...")
    try:
        response = importer.session.get(f"{importer.api_base_url}/api/list-contract")
        print(f"📥 Status: {response.status_code}")
        print(f"📋 Resposta: {response.text}")
        
        if response.status_code == 200:
            result = response.json()
            contracts = result.get('contracts', [])
            if contracts and len(contracts) > 0:
                contract_id = contracts[0].get('id')
                print(f"✅ Contrato encontrado: {contract_id}")
                print(f"📋 Detalhes: {contracts[0].get('contractor', 'N/A')} - {contracts[0].get('alias', 'N/A')}")
                return contract_id
            else:
                print("⚠️  Nenhum contrato encontrado")
        else:
            print(f"❌ Erro ao listar contratos: {response.status_code}")
            
    except Exception as e:
        print(f"❌ Erro ao listar contratos: {e}")
    
    # Se não encontrou contratos, tentar criar um contrato de teste
    print("\n🔧 Tentando criar um contrato de teste...")
    try:
        # Primeiro, listar planos para usar um planId válido
        plans_response = importer.session.get(f"{importer.api_base_url}/api/list-plan")
        print(f"📋 Planos - Status: {plans_response.status_code}")
        print(f"📋 Planos - Resposta: {plans_response.text}")
        
        if plans_response.status_code == 200:
            plans = plans_response.json()
            if plans and len(plans) > 0:
                plan_id = plans[0].get('id')
                print(f"✅ Plano encontrado: {plan_id}")
                
                # Criar contrato de teste
                contract_data = {
                    "contractor": "Empresa Teste",
                    "cnpj": "12345678000195",
                    "cpf": "12345678901",
                    "alias": "Teste Importação",
                    "startValidity": "2024-01-01T00:00:00.000Z",
                    "endValidity": "2024-12-31T23:59:59.000Z",
                    "statusText": "Ativo",
                    "planId": plan_id
                }
                
                print(f"📤 Criando contrato: {contract_data}")
                create_response = importer.session.post(
                    f"{importer.api_base_url}/api/create-contract",
                    json=contract_data
                )
                
                print(f"📥 Status: {create_response.status_code}")
                print(f"📋 Resposta: {create_response.text}")
                
                if create_response.status_code == 201:
                    result = create_response.json()
                    contract_id = result.get('contract', {}).get('id')
                    print(f"✅ Contrato criado com ID: {contract_id}")
                    return contract_id
                else:
                    print(f"❌ Erro ao criar contrato: {create_response.status_code}")
            else:
                print("⚠️  Nenhum plano encontrado")
        else:
            print(f"❌ Erro ao listar planos: {plans_response.status_code}")
            
    except Exception as e:
        print(f"❌ Erro ao criar contrato: {e}")
    
    return None

def main():
    print("🚀 Buscando Contract ID Válido")
    print("=" * 40)
    
    contract_id = find_valid_contract()
    
    if contract_id:
        print(f"\n✅ Contract ID válido encontrado: {contract_id}")
        print(f"\n📝 Agora você pode executar a importação com:")
        print(f"   ./run_import.sh {contract_id}")
        print(f"   ou")
        print(f"   python import_massive.py files/file-1703067882400-692501892.xlsx {contract_id} mapping_specific.json")
    else:
        print("\n❌ Não foi possível encontrar ou criar um contrato válido")
        print("📝 Verifique se a API está funcionando corretamente")

if __name__ == "__main__":
    main()
