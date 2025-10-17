#!/home/tomas/dev/backend-aguas/venv/bin/python3
"""
Script para processar uploads com status "waiting" e criar Orders baseadas nos dados do Excel.
"""

import requests
import pandas as pd
import json
import os
from typing import Dict, List, Any, Optional
from pathlib import Path
from dotenv import load_dotenv

# Carrega variáveis do arquivo .env
load_dotenv()

class UploadProcessor:
    def __init__(self, base_url: str = "http://localhost:5050"):
        self.base_url = base_url
        self.session = requests.Session()
        self.auth_token = None
        
    def login(self, email: str, password: str) -> bool:
        """Faz login na API e armazena o token de autenticação."""
        try:
            response = self.session.post(
                f"{self.base_url}/api/login",
                json={"email": email, "password": password}
            )
            
            if response.status_code == 200:
                data = response.json()
                self.auth_token = data.get("accessToken")
                print(f"✅ Login realizado com sucesso!")
                return True
            else:
                print(f"❌ Erro no login: {response.status_code} - {response.text}")
                return False
                
        except Exception as e:
            print(f"❌ Erro ao fazer login: {e}")
            return False
    
    def get_uploads(self) -> List[Dict[str, Any]]:
        """Busca lista de uploads da API."""
        try:
            headers = {"Authorization": f"Bearer {self.auth_token}"}
            response = self.session.get(
                f"{self.base_url}/api/list-uploads",
                headers=headers
            )
            
            if response.status_code == 200:
                data = response.json()
                uploads = data.get("uploads", [])
                print(f"📋 Encontrados {len(uploads)} uploads")
                return uploads
            else:
                print(f"❌ Erro ao buscar uploads: {response.status_code} - {response.text}")
                return []
                
        except Exception as e:
            print(f"❌ Erro ao buscar uploads: {e}")
            return []
    
    def filter_waiting_uploads(self, uploads: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Filtra uploads com status 'waiting'."""
        waiting_uploads = [upload for upload in uploads if upload.get("status") == "waiting"]
        print(f"⏳ Encontrados {len(waiting_uploads)} uploads com status 'waiting'")
        return waiting_uploads
    
    def read_excel_file(self, file_path: str) -> Optional[pd.DataFrame]:
        """Lê arquivo Excel e retorna DataFrame."""
        try:
            if not os.path.exists(file_path):
                print(f"❌ Arquivo não encontrado: {file_path}")
                return None
                
            # Tenta ler o Excel
            df = pd.read_excel(file_path)
            print(f"📊 Excel lido com sucesso: {len(df)} linhas, {len(df.columns)} colunas")
            print(f"📋 Colunas disponíveis: {list(df.columns)}")
            return df
            
        except Exception as e:
            print(f"❌ Erro ao ler Excel {file_path}: {e}")
            return None
    
    def map_excel_to_order_fields(self, df: pd.DataFrame, field_mappings: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Mapeia dados do Excel para campos de Order baseado no fieldMappings."""
        orders = []
        
        if not field_mappings:
            print("⚠️ Nenhum fieldMappings encontrado")
            return orders
        
        print(f"🗺️ Field mappings encontrados: {field_mappings}")
        
        # Mapeia cada linha do Excel para uma Order
        for index, row in df.iterrows():
            order_data = {}
            
            # Mapeia campos baseado no fieldMappings
            for model_field, mapping_info in field_mappings.items():
                if isinstance(mapping_info, dict) and "columnName" in mapping_info:
                    column_name = mapping_info["columnName"]
                    if column_name in df.columns:
                        value = row[column_name]
                        # Converte NaN para None
                        if pd.isna(value):
                            value = None
                        order_data[model_field] = value
                        print(f"  📝 {model_field} <- {column_name}: {value}")
            
            # Adiciona campos obrigatórios se não estiverem mapeados
            if "number" not in order_data:
                order_data["number"] = f"OS-{index + 1:04d}"
            
            if "contractId" not in order_data:
                print("⚠️ contractId não encontrado no mapeamento - será necessário definir manualmente")
                # Você pode definir um contractId padrão aqui se necessário
                # order_data["contractId"] = "seu-contract-id-padrao"
            
            orders.append(order_data)
            print(f"📋 Order {index + 1} mapeada: {order_data}")
        
        return orders
    
    def create_order(self, order_data: Dict[str, Any]) -> bool:
        """Cria uma Order na API."""
        try:
            headers = {
                "Authorization": f"Bearer {self.auth_token}",
                "Content-Type": "application/json"
            }
            
            response = self.session.post(
                f"{self.base_url}/api/create-order",
                json=order_data,
                headers=headers
            )
            
            if response.status_code == 200:
                data = response.json()
                print(f"✅ Order criada com sucesso: {data.get('id', 'N/A')}")
                return True
            else:
                print(f"❌ Erro ao criar Order: {response.status_code} - {response.text}")
                return False
                
        except Exception as e:
            print(f"❌ Erro ao criar Order: {e}")
            return False
    
    def process_upload(self, upload: Dict[str, Any]) -> bool:
        """Processa um upload individual."""
        print(f"\n🔄 Processando upload: {upload.get('originalName', 'N/A')}")
        
        # Lê o arquivo Excel
        file_path = upload.get("path")
        if not file_path:
            print("❌ Caminho do arquivo não encontrado")
            return False
        
        df = self.read_excel_file(file_path)
        if df is None:
            return False
        
        # Obtém fieldMappings
        field_mappings = upload.get("fieldMappings", {})
        if not field_mappings:
            print("❌ fieldMappings não encontrado")
            return False
        
        # Mapeia dados do Excel para Orders
        orders = self.map_excel_to_order_fields(df, field_mappings)
        if not orders:
            print("❌ Nenhuma Order mapeada")
            return False
        
        # Cria Orders na API
        success_count = 0
        for order in orders:
            if self.create_order(order):
                success_count += 1
        
        print(f"✅ {success_count}/{len(orders)} Orders criadas com sucesso")
        return success_count > 0
    
    def run(self, email: str, password: str):
        """Executa o fluxo completo."""
        print("🚀 Iniciando processamento de uploads...")
        
        # 1. Login
        if not self.login(email, password):
            return
        
        # 2. Buscar uploads
        uploads = self.get_uploads()
        if not uploads:
            return
        
        # 3. Filtrar uploads com status "waiting"
        waiting_uploads = self.filter_waiting_uploads(uploads)
        if not waiting_uploads:
            print("ℹ️ Nenhum upload com status 'waiting' encontrado")
            return
        
        # 4. Processar cada upload
        processed_count = 0
        for upload in waiting_uploads:
            if self.process_upload(upload):
                processed_count += 1
        
        print(f"\n🎉 Processamento concluído: {processed_count}/{len(waiting_uploads)} uploads processados com sucesso")


def main():
    """Função principal."""
    # Configurações
    BASE_URL = os.getenv("BASE_URL", "http://localhost:5050")
    EMAIL = os.getenv("EMAIL")
    PASSWORD = os.getenv("PASSWORD")
    
    if not EMAIL or not PASSWORD:
        print("❌ EMAIL e PASSWORD devem estar definidos no arquivo .env")
        print("💡 Copie o arquivo env.example para .env e configure suas credenciais")
        return
    
    # Cria e executa o processador
    processor = UploadProcessor(BASE_URL)
    processor.run(EMAIL, PASSWORD)


if __name__ == "__main__":
    main()
