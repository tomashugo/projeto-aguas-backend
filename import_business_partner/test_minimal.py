#!/usr/bin/env python3
"""
Script para testar com dados mínimos
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from import_massive import MassiveImporter

def test_minimal_business_partner():
    """Testa criação com dados mínimos"""
    print("🧪 Testando BusinessPartner com dados mínimos...")
    
    importer = MassiveImporter()
    
    # Fazer autenticação
    if not importer.authenticate():
        print("❌ Falha na autenticação")
        return False
    
    # Dados completos para teste
    minimal_data = {
        "contractId": "62e44e63-8727-46c7-9882-5c6d6c060dd5",  # Segundo contrato da lista
        "name": "Teste",
        "cpf": "12345678901",
        "cnpj": "12345678000195",
        "address": "Rua Teste, 123",
        "cep": "12345678",
        "email": "teste@empresa.com",
        "phone": "11999999999"
    }
    
    print(f"📤 Enviando dados mínimos: {minimal_data}")
    
    # Tentar criar BusinessPartner
    partner_id = importer.create_business_partner(minimal_data)
    
    if partner_id:
        print(f"✅ BusinessPartner criado com ID: {partner_id}")
        return True
    else:
        print("❌ Falha ao criar BusinessPartner")
        return False

def main():
    print("🚀 Teste com Dados Mínimos")
    print("=" * 30)
    
    if test_minimal_business_partner():
        print("\n✅ Teste passou! A API está funcionando.")
    else:
        print("\n❌ Teste falhou! Verifique os logs acima.")

if __name__ == "__main__":
    main()
