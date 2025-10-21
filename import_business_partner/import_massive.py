#!/usr/bin/env python3
"""
Script para importação massiva de BusinessPartners e ConsumerUnits
através dos endpoints da API.

Uso:
    python import_massive.py <arquivo_excel> <contract_id> <arquivo_mapeamento>

Exemplo:
    python import_massive.py files/dados.xlsx 123e4567-e89b-12d3-a456-426614174000 mapping.json
"""

import sys
import json
import pandas as pd
import requests
import argparse
from datetime import datetime
from typing import Dict, Any, Optional
import time
import os
from dotenv import load_dotenv

class MassiveImporter:
    def __init__(self, api_base_url: str = "http://localhost:5050"):
        self.api_base_url = api_base_url
        self.session = requests.Session()
        self.auth_token = None
        
        # Carregar variáveis de ambiente
        load_dotenv()
    
    def authenticate(self) -> bool:
        """Faz login na API e obtém o token de autenticação"""
        email = os.getenv('EMAIL')
        password = os.getenv('PASSWORD')
        
        if not email or not password:
            print("❌ Variáveis EMAIL e PASSWORD não encontradas no arquivo .env")
            return False
        
        try:
            print("🔐 Fazendo login na API...")
            response = self.session.post(
                f"{self.api_base_url}/api/login",
                json={"email": email, "password": password},
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 200:
                result = response.json()
                self.auth_token = result.get("accessToken")
                if self.auth_token:
                    # Configurar header de autorização para todas as requisições
                    self.session.headers.update({"Authorization": f"Bearer {self.auth_token}"})
                    print("✅ Login realizado com sucesso")
                    return True
                else:
                    print("❌ accessToken não encontrado na resposta de login")
                    print(f"📋 Resposta recebida: {result}")
                    return False
            else:
                print(f"❌ Erro no login: {response.status_code} - {response.text}")
                return False
                
        except requests.exceptions.RequestException as e:
            print(f"❌ Erro de conexão no login: {e}")
            return False
        
    def load_mapping_config(self, mapping_file_path: str) -> Dict[str, Any]:
        """Carrega o arquivo de mapeamento JSON"""
        try:
            with open(mapping_file_path, 'r', encoding='utf-8') as f:
                return json.load(f)
        except FileNotFoundError:
            print(f"❌ Arquivo de mapeamento não encontrado: {mapping_file_path}")
            sys.exit(1)
        except json.JSONDecodeError as e:
            print(f"❌ Erro ao decodificar JSON: {e}")
            sys.exit(1)
    
    def load_excel_data(self, excel_file_path: str) -> pd.DataFrame:
        """Carrega os dados do arquivo Excel"""
        try:
            df = pd.read_excel(excel_file_path)
            print(f"✅ Arquivo Excel carregado com {len(df)} registros")
            return df
        except FileNotFoundError:
            print(f"❌ Arquivo Excel não encontrado: {excel_file_path}")
            sys.exit(1)
        except Exception as e:
            print(f"❌ Erro ao carregar arquivo Excel: {e}")
            sys.exit(1)
    
    def map_business_partner_data(self, row: pd.Series, mapping: Dict[str, str], contract_id: str) -> Dict[str, Any]:
        """Mapeia os dados da linha do Excel para o formato do BusinessPartner"""
        business_partner_data = {
            "contractId": contract_id
        }
        
        # Mapear campos do business partner
        for field, column_name in mapping.items():
            if column_name and column_name in row and pd.notna(row[column_name]):
                value = row[column_name]
                
                # Limpar strings (remover espaços extras)
                if isinstance(value, str):
                    value = value.strip()
                    if not value:  # Se ficou vazio após strip, pular
                        continue
                
                # Tratar campos especiais
                if field == "birthDate" and isinstance(value, str):
                    try:
                        # Tentar converter string para data
                        value = datetime.strptime(value, "%Y-%m-%d").isoformat()
                    except ValueError:
                        try:
                            value = datetime.strptime(value, "%d/%m/%Y").isoformat()
                        except ValueError:
                            print(f"⚠️  Formato de data inválido para {column_name}: {value}")
                            value = None
                elif field == "birthDate" and hasattr(value, 'date'):
                    value = value.date().isoformat()
                
                business_partner_data[field] = value
        
        return business_partner_data
    
    def map_consumer_unit_data(self, row: pd.Series, mapping: Dict[str, str], contract_id: str, partner_id: str) -> Dict[str, Any]:
        """Mapeia os dados da linha do Excel para o formato do ConsumerUnit"""
        consumer_unit_data = {
            "contractId": contract_id,
            "partnerId": partner_id
        }
        
        # Mapear campos do consumer unit
        for field, column_name in mapping.items():
            if column_name and column_name in row and pd.notna(row[column_name]):
                value = row[column_name]
                
                # Limpar strings (remover espaços extras)
                if isinstance(value, str):
                    value = value.strip()
                    if not value:  # Se ficou vazio após strip, pular
                        continue
                
                # Tratar campos numéricos
                if field in ["latitude", "longitude"]:
                    try:
                        value = value.replace(',', '.')
                        value = float(value)
                    except (ValueError, TypeError):
                        print(f"⚠️  Valor inválido para {field}: {value}")
                        value = None
                elif field == "installation":
                    # Converter installation para string e remover .0 se for float
                    if isinstance(value, float):
                        # Se for um número inteiro como float (ex: 420466369.0), converter para int primeiro
                        if value.is_integer():
                            value = str(int(value))
                        else:
                            value = str(value)
                    else:
                        value = str(value)
                
                consumer_unit_data[field] = value
        
        return consumer_unit_data
    
    def create_business_partner(self, data: Dict[str, Any]) -> Optional[str]:
        """Cria um BusinessPartner via API"""
        try:
            print(f"📤 Enviando BusinessPartner para API...")
            
            response = self.session.post(
                f"{self.api_base_url}/api/create-business-partner",
                json=data,
                headers={"Content-Type": "application/json"}
            )
            
            print(f"📥 Resposta da API: {response.status_code}")
            print(f"📋 Conteúdo da resposta: {response.text}")
            
            if response.status_code == 200:
                result = response.json()
                business_partner = result.get("businessPartner", {})
                business_partner_id = business_partner.get("id")
                print(f"✅ BusinessPartner criado com ID: {business_partner_id}")
                return business_partner_id
            else:
                print(f"❌ Erro ao criar BusinessPartner: {response.status_code} - {response.text}")
                return None
                
        except requests.exceptions.RequestException as e:
            print(f"❌ Erro de conexão ao criar BusinessPartner: {e}")
            return None
    
    def check_consumer_unit_exists(self, installation: str, contract_id: str) -> Optional[Dict[str, Any]]:
        """Verifica se um ConsumerUnit já existe pela instalação"""
        try:
            response = self.session.put(
                f"{self.api_base_url}/api/load-consumer-unit-by-installation-and-contract-id",
                json={"installation": installation, "contractId": contract_id},
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 200:
                result = response.json()
                return result.get("consumerUnit")
            elif response.status_code == 404:
                return None  # Não existe
            else:
                print(f"⚠️  Erro ao verificar ConsumerUnit: {response.status_code} - {response.text}")
                return None
                
        except requests.exceptions.RequestException as e:
            print(f"⚠️  Erro de conexão ao verificar ConsumerUnit: {e}")
            return None

    def edit_consumer_unit(self, consumer_unit_id: str, data: Dict[str, Any]) -> bool:
        """Edita um ConsumerUnit existente via API"""
        try:
            print(f"📝 Editando ConsumerUnit existente...")
            
            # Adicionar o ID ao body
            edit_data = {**data, "id": consumer_unit_id}
            
            response = self.session.put(
                f"{self.api_base_url}/api/edit-consumer-unit",
                json=edit_data,
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 200:
                print("✅ ConsumerUnit editado com sucesso")
                return True
            else:
                print(f"❌ Erro ao editar ConsumerUnit: {response.status_code} - {response.text}")
                return False
                
        except requests.exceptions.RequestException as e:
            print(f"❌ Erro de conexão ao editar ConsumerUnit: {e}")
            return False

    def create_consumer_unit(self, data: Dict[str, Any]) -> bool:
        """Cria um ConsumerUnit via API"""
        try:
            print(f"📤 Enviando ConsumerUnit para API: {data}")
            response = self.session.post(
                f"{self.api_base_url}/api/create-consumer-unit",
                json=data,
                headers={"Content-Type": "application/json"}
            )
            
            print(f"📥 Resposta da API: {response.status_code}")
            print(f"📋 Conteúdo da resposta: {response.text}")
            
            if response.status_code == 200:
                print("✅ ConsumerUnit criado com sucesso")
                return True
            else:
                print(f"❌ Erro ao criar ConsumerUnit: {response.status_code} - {response.text}")
                return False
                
        except requests.exceptions.RequestException as e:
            print(f"❌ Erro de conexão ao criar ConsumerUnit: {e}")
            return False
    
    def process_import(self, excel_file_path: str, contract_id: str, mapping_file_path: str):
        """Processa a importação massiva"""
        print(f"🚀 Iniciando importação massiva...")
        print(f"📁 Arquivo Excel: {excel_file_path}")
        print(f"🆔 Contract ID: {contract_id}")
        print(f"🗂️  Arquivo de mapeamento: {mapping_file_path}")
        print("-" * 50)
        
        # Fazer autenticação primeiro
        if not self.authenticate():
            print("❌ Falha na autenticação. Abortando importação.")
            return
        
        # Carregar configurações e dados
        mapping_config = self.load_mapping_config(mapping_file_path)
        df = self.load_excel_data(excel_file_path)
        
        # Verificar se as colunas do mapeamento existem no Excel
        all_columns = set()
        for entity_mapping in mapping_config.values():
            for column in entity_mapping.values():
                if column is not None:  # Ignorar valores null
                    all_columns.add(column)
        
        missing_columns = all_columns - set(df.columns)
        if missing_columns:
            print(f"❌ Colunas não encontradas no Excel: {missing_columns}")
            print(f"📋 Colunas disponíveis: {list(df.columns)}")
            sys.exit(1)
        
        # Contadores
        business_partners_created = 0
        consumer_units_created = 0
        errors = 0
        
        # Processar cada linha
        for index, row in df.iterrows():
            print(f"\n📝 Processando linha {index + 1}/{len(df)}")
            
            try:
                # Criar BusinessPartner
                bp_data = self.map_business_partner_data(
                    row, 
                    mapping_config["business_partner"], 
                    contract_id
                )
                
                print(f"👤 Criando BusinessPartner: {bp_data.get('name', 'N/A')}")
                partner_id = self.create_business_partner(bp_data)
                
                if partner_id:
                    business_partners_created += 1
                    print(f"✅ BusinessPartner criado com ID: {partner_id}")
                    
                    # Verificar se ConsumerUnit já existe
                    cu_data = self.map_consumer_unit_data(
                        row,
                        mapping_config["consumer_unit"],
                        contract_id,
                        partner_id
                    )
                    
                    installation = cu_data.get('installation')
                    if installation:
                        print(f"🔍 Verificando se instalação {installation} já existe...")
                        existing_cu = self.check_consumer_unit_exists(installation, contract_id)
                        
                        if existing_cu:
                            print(f"📝 ConsumerUnit já existe, editando com novo BusinessPartner...")
                            # Garantir que o contractId correto seja usado
                            cu_data['contractId'] = contract_id
                            if self.edit_consumer_unit(existing_cu['id'], cu_data):
                                consumer_units_created += 1
                                print(f"✅ ConsumerUnit editado com sucesso")
                            else:
                                errors += 1
                        else:
                            print(f"🏠 Criando novo ConsumerUnit: {installation}")
                            if self.create_consumer_unit(cu_data):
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
                
                # Pequena pausa para não sobrecarregar a API
                time.sleep(0.1)
                
            except Exception as e:
                errors += 1
                print(f"❌ Erro ao processar linha {index + 1}: {e}")
        
        # Resumo final
        print("\n" + "=" * 50)
        print("📊 RESUMO DA IMPORTAÇÃO")
        print("=" * 50)
        print(f"✅ BusinessPartners criados: {business_partners_created}")
        print(f"✅ ConsumerUnits criados: {consumer_units_created}")
        print(f"❌ Erros: {errors}")
        print(f"📈 Taxa de sucesso: {((business_partners_created + consumer_units_created) / (len(df) * 2)) * 100:.1f}%")

def main():
    parser = argparse.ArgumentParser(
        description="Importação massiva de BusinessPartners e ConsumerUnits",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Exemplos de uso:
  python import_massive.py files/dados.xlsx 123e4567-e89b-12d3-a456-426614174000 mapping.json
  python import_massive.py files/dados.xlsx 123e4567-e89b-12d3-a456-426614174000 mapping.json --api-url http://localhost:3000
        """
    )
    
    parser.add_argument("excel_file", help="Caminho para o arquivo Excel")
    parser.add_argument("contract_id", help="ID do contrato")
    parser.add_argument("mapping_file", help="Caminho para o arquivo de mapeamento JSON")
    parser.add_argument("--api-url", default="http://localhost:3000", help="URL base da API (padrão: http://localhost:3000)")
    
    args = parser.parse_args()
    
    # Validar argumentos
    if not args.excel_file or not args.contract_id or not args.mapping_file:
        print("❌ Todos os argumentos são obrigatórios")
        parser.print_help()
        sys.exit(1)
    
    # Criar e executar o importador
    importer = MassiveImporter(args.api_url)
    importer.process_import(args.excel_file, args.contract_id, args.mapping_file)

if __name__ == "__main__":
    main()
