#!/usr/bin/env python3
"""
Script para testar a autenticação com a API
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from import_massive import MassiveImporter

def test_authentication():
    """Testa a autenticação com a API"""
    print("🔐 Testando autenticação com a API...")
    
    # Verificar se o arquivo .env existe
    if not os.path.exists('.env'):
        print("❌ Arquivo .env não encontrado. Crie um arquivo .env com suas credenciais:")
        print("   cp env.example .env")
        print("   nano .env")
        return False
    
    # Criar importador e testar autenticação
    importer = MassiveImporter()
    
    # Tentar fazer login
    if importer.authenticate():
        print("✅ Autenticação bem-sucedida!")
        print(f"🔑 Token obtido: {importer.auth_token[:20]}...")
        return True
    else:
        print("❌ Falha na autenticação")
        return False

def main():
    print("🚀 Teste de Autenticação")
    print("=" * 30)
    
    if test_authentication():
        print("\n✅ Teste de autenticação passou!")
        print("📝 Agora você pode executar a importação:")
        print("   ./run_import.sh <CONTRACT_ID>")
    else:
        print("\n❌ Teste de autenticação falhou!")
        print("📝 Verifique suas credenciais no arquivo .env")

if __name__ == "__main__":
    main()
