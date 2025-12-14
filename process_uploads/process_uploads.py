#!/home/tomas/dev/backend-aguas/venv/bin/python3
"""
Script para processar uploads com status "waiting" e criar Orders baseadas nos dados do Excel.
"""

import requests
import pandas as pd
import json
import os
import sys
from datetime import datetime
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
        self.processing_report = {
            "total_orders": 0,
            "created_orders": 0,
            "skipped_orders": 0,
            "errors": []
        }
        self.log_file = None
        self.original_stdout = sys.stdout
        self.current_log_path = None
        
    def setup_logging(self, upload_id: str):
        """Configura o sistema de logging para um upload específico."""
        # Cria o nome do arquivo de log com ID do upload + data/hora
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        log_filename = f"{upload_id}_{timestamp}.log"
        log_path = os.path.join("logs", log_filename)
        
        # Cria o arquivo de log
        self.log_file = open(log_path, 'w', encoding='utf-8')
        # Guarda o caminho completo do log para ser enviado ao backend
        self.current_log_path = os.path.join("process_uploads", log_path)
        
        # Redireciona stdout para o arquivo de log e console
        class TeeOutput:
            def __init__(self, file, original_stdout):
                self.file = file
                self.original_stdout = original_stdout
                
            def write(self, text):
                self.file.write(text)
                self.file.flush()
                self.original_stdout.write(text)
                self.original_stdout.flush()
                
            def flush(self):
                self.file.flush()
                self.original_stdout.flush()
        
        sys.stdout = TeeOutput(self.log_file, self.original_stdout)
        print(f"📝 Log iniciado: {log_path}")
        
    def close_logging(self):
        """Fecha o sistema de logging."""
        if self.log_file:
            sys.stdout = self.original_stdout
            self.log_file.close()
            self.log_file = None
            self.current_log_path = None
        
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
            
            # Adiciona campos para busca de service type e consumer unit
            # Estes campos serão usados para buscar os IDs correspondentes
            # Usa o campo 'type' como service type name se serviceTypeName não estiver mapeado
            service_type_name = order_data.get("serviceTypeName") or order_data.get("type")
            order_data["_service_type_name"] = service_type_name
            
            # Normaliza o número de instalação
            installation = order_data.get("installation")
            if installation:
                # Converte para string e remove espaços
                installation = str(installation).strip()
                # Remove .0 do final (formato float do Excel)
                if installation.endswith('.0'):
                    installation = installation[:-2]
                # Remove espaços extras
                installation = installation.strip()
            order_data["_installation"] = installation
            
            orders.append(order_data)
            print(f"📋 Order {index + 1} mapeada: {order_data}")
        
        return orders
    
    def check_order_exists(self, number: str, contract_id: str) -> bool:
        """Verifica se uma ordem já existe pelo número e contractId."""
        try:
            headers = {"Authorization": f"Bearer {self.auth_token}"}
            response = self.session.get(
                f"{self.base_url}/api/load-order-by-number-and-contract-id/{number}/{contract_id}",
                headers=headers
            )
            
            if response.status_code == 200:
                print(f"⚠️ Order {number} já existe no contrato {contract_id}")
                return True
            elif response.status_code == 404:
                print(f"✅ Order {number} não existe, pode ser criada")
                return False
            else:
                print(f"❌ Erro ao verificar order: {response.status_code} - {response.text}")
                return True  # Em caso de erro, assume que existe para não duplicar
                
        except Exception as e:
            print(f"❌ Erro ao verificar order: {e}")
            return True  # Em caso de erro, assume que existe para não duplicar

    def get_service_type_id(self, service_type_name: str, contract_id: str) -> Optional[str]:
        """Busca o ID do service type pelo nome e contractId."""
        try:
            headers = {
                "Authorization": f"Bearer {self.auth_token}",
                "Content-Type": "application/json"
            }
            
            response = self.session.put(
                f"{self.base_url}/api/load-service-type-by-name-and-contract-id",
                json={"name": service_type_name, "contractId": contract_id},
                headers=headers
            )
            
            if response.status_code == 200:
                data = response.json()
                service_type_id = data.get("serviceType", {}).get("id")
                print(f"✅ Service Type encontrado: {service_type_name} -> {service_type_id}")
                return service_type_id
            elif response.status_code == 404:
                print(f"❌ Service Type não encontrado: {service_type_name}")
                return None
            else:
                print(f"❌ Erro ao buscar service type: {response.status_code} - {response.text}")
                return None
                
        except Exception as e:
            print(f"❌ Erro ao buscar service type: {e}")
            return None

    def normalize_installation(self, installation: str) -> List[str]:
        """Normaliza o número de instalação e retorna variações possíveis para tentar."""
        if not installation:
            return []
        
        # Normaliza: remove espaços, converte para string
        normalized = str(installation).strip()
        
        # Remove .0 do final se existir (formato float do Excel)
        if normalized.endswith('.0'):
            normalized = normalized[:-2].strip()
        
        # Remove espaços extras que possam ter sobrado
        normalized = normalized.strip()
        
        variations = [normalized]  # Sempre tenta primeiro o formato normalizado
        
        # Se for numérico, tenta diferentes formatos
        if normalized.isdigit():
            # Tenta com zeros à esquerda removidos (se for número)
            try:
                without_leading_zeros = str(int(normalized))
                if without_leading_zeros != normalized:
                    variations.append(without_leading_zeros)
            except ValueError:
                pass
            
            # Tenta com zeros à esquerda para diferentes tamanhos comuns
            # Formato comum de instalação pode ter 9, 12 ou 15 dígitos
            for target_length in [9, 12, 15]:
                if len(normalized) < target_length:
                    with_leading_zeros = normalized.zfill(target_length)
                    if with_leading_zeros != normalized and with_leading_zeros not in variations:
                        variations.append(with_leading_zeros)
        else:
            # Se não for totalmente numérico, tenta remover caracteres não numéricos
            digits_only = ''.join(filter(str.isdigit, normalized))
            if digits_only and digits_only != normalized:
                variations.append(digits_only)
        
        # Remove duplicatas mantendo ordem
        seen = set()
        unique_variations = []
        for var in variations:
            if var and var not in seen:
                seen.add(var)
                unique_variations.append(var)
        
        return unique_variations
    
    def get_consumer_unit_id(self, installation: str, contract_id: str) -> Optional[str]:
        """Busca o ID da consumer unit pela instalação e contractId."""
        if not installation:
            print(f"❌ Número de instalação vazio")
            return None
        
        # Normaliza e obtém variações possíveis
        variations = self.normalize_installation(installation)
        
        if not variations:
            print(f"❌ Não foi possível normalizar o número de instalação: {installation}")
            return None
        
        headers = {
            "Authorization": f"Bearer {self.auth_token}",
            "Content-Type": "application/json"
        }
        
        # Tenta cada variação
        for variation in variations:
            try:
                print(f"🔍 Tentando buscar Consumer Unit com instalação: '{variation}' (original: '{installation}')")
                
                response = self.session.put(
                    f"{self.base_url}/api/load-consumer-unit-by-installation-and-contract-id",
                    json={"installation": variation, "contractId": contract_id},
                    headers=headers
                )
                
                if response.status_code == 200:
                    data = response.json()
                    consumer_unit_id = data.get("consumerUnit", {}).get("id")
                    print(f"✅ Consumer Unit encontrada: '{variation}' -> {consumer_unit_id}")
                    return consumer_unit_id
                elif response.status_code == 404:
                    print(f"⚠️ Consumer Unit não encontrada com instalação: '{variation}'")
                    continue  # Tenta próxima variação
                else:
                    print(f"❌ Erro ao buscar consumer unit: {response.status_code} - {response.text}")
                    # Em caso de erro diferente de 404, retorna None
                    return None
                    
            except Exception as e:
                print(f"❌ Erro ao buscar consumer unit com variação '{variation}': {e}")
                continue  # Tenta próxima variação
        
        # Se nenhuma variação funcionou
        print(f"❌ Consumer Unit não encontrada após tentar {len(variations)} variação(ões) do número '{installation}'")
        print(f"   Variações tentadas: {variations}")
        return None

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

    def update_upload(self, upload_id: str) -> bool:
        """Atualiza o upload com o resultado do processamento via endpoint /edit-upload."""
        try:
            headers = {
                "Authorization": f"Bearer {self.auth_token}",
                "Content-Type": "application/json",
            }

            update_data = {
                "id": upload_id,
                "status": "valid",
                # Mapeamento solicitado
                "processedOrders": self.processing_report.get("total_orders", 0),
                "createdOrders": self.processing_report.get("created_orders", 0),
                "ignoredOrders": self.processing_report.get("skipped_orders", 0),
                "ordersWithError": len(self.processing_report.get("errors", [])),
            }

            # Envia também o caminho do log se disponível (campo existe no modelo)
            if self.current_log_path:
                update_data["logPath"] = self.current_log_path

            response = self.session.put(
                f"{self.base_url}/api/edit-upload",
                json=update_data,
                headers=headers,
            )

            if response.status_code == 200:
                print(f"✅ Upload atualizado com sucesso: {upload_id}")
                return True
            else:
                print(
                    f"❌ Erro ao atualizar upload: {response.status_code} - {response.text}"
                )
                return False
        except Exception as e:
            print(f"❌ Erro ao atualizar upload: {e}")
            return False
    
    def process_upload(self, upload: Dict[str, Any]) -> bool:
        """Processa um upload individual."""
        print(f"\n🔄 Processando upload: {upload.get('originalName', 'N/A')}")
        
        # Lê o arquivo Excel
        file_path = upload.get("path")
        if not file_path:
            print("❌ Caminho do arquivo não encontrado")
            return False
        
        # Ajusta o caminho para subir um nível na hierarquia
        if file_path.startswith("uploads/"):
            file_path = f"../{file_path}"
        
        df = self.read_excel_file(file_path)
        if df is None:
            return False
        
        # Obtém fieldMappings
        field_mappings = upload.get("fieldMappings", {})
        if not field_mappings:
            print("❌ fieldMappings não encontrado")
            return False
        
        # Converte fieldMappings de lista para dicionário se necessário
        if isinstance(field_mappings, list):
            field_mappings_dict = {}
            for mapping in field_mappings:
                if isinstance(mapping, dict) and "modelField" in mapping and "columnName" in mapping:
                    field_mappings_dict[mapping["modelField"]] = {"columnName": mapping["columnName"]}
            field_mappings = field_mappings_dict
            print(f"🔄 Field mappings convertidos: {field_mappings}")
        
        # Obtém contractId do upload
        contract_id = upload.get("contractId")
        if not contract_id:
            print("❌ contractId não encontrado no upload")
            return False
        
        print(f"📋 ContractId do upload: {contract_id}")
        
        # Mapeia dados do Excel para Orders
        orders = self.map_excel_to_order_fields(df, field_mappings)
        if not orders:
            print("❌ Nenhuma Order mapeada")
            return False
        
        # Processa cada ordem individualmente
        success_count = 0
        for i, order in enumerate(orders):
            print(f"\n📋 Processando Order {i + 1}/{len(orders)}: {order.get('number', 'N/A')}")
            
            # Atualiza contador total
            self.processing_report["total_orders"] += 1
            
            # Adiciona contractId do upload a cada ordem
            order["contractId"] = contract_id
            
            # Verifica se a ordem já existe
            if self.check_order_exists(order.get("number"), order.get("contractId")):
                print(f"⏭️ Order {order.get('number')} já existe, pulando...")
                self.processing_report["skipped_orders"] += 1
                self.processing_report["errors"].append({
                    "order_number": order.get("number"),
                    "reason": "Order já existe",
                    "details": f"Order {order.get('number')} já existe no contrato {order.get('contractId')}"
                })
                continue
            
            # Busca service type ID se necessário
            service_type_id = None
            if order.get("_service_type_name"):
                service_type_id = self.get_service_type_id(
                    order.get("_service_type_name"), 
                    order.get("contractId")
                )
                if not service_type_id:
                    print(f"❌ Service Type não encontrado: {order.get('_service_type_name')}")
                    self.processing_report["skipped_orders"] += 1
                    self.processing_report["errors"].append({
                        "order_number": order.get("number"),
                        "reason": "Service Type não encontrado",
                        "details": f"Service Type '{order.get('_service_type_name')}' não encontrado no contrato {order.get('contractId')}"
                    })
                    continue
            
            # Busca consumer unit ID se necessário
            consumer_unit_id = None
            if order.get("_installation"):
                consumer_unit_id = self.get_consumer_unit_id(
                    order.get("_installation"), 
                    order.get("contractId")
                )
                if not consumer_unit_id:
                    print(f"❌ Consumer Unit não encontrada: {order.get('_installation')}")
                    self.processing_report["skipped_orders"] += 1
                    self.processing_report["errors"].append({
                        "order_number": order.get("number"),
                        "reason": "Consumer Unit não encontrada",
                        "details": f"Consumer Unit com instalação '{order.get('_installation')}' não encontrada no contrato {order.get('contractId')}"
                    })
                    continue
            
            # Validação obrigatória dos campos críticos
            if not order.get("number"):
                print(f"❌ Order sem number, pulando...")
                self.processing_report["skipped_orders"] += 1
                self.processing_report["errors"].append({
                    "order_number": order.get("number", "N/A"),
                    "reason": "Number não encontrado",
                    "details": "Order não possui number válido"
                })
                continue
            
            if not order.get("contractId"):
                print(f"❌ Order sem contractId, pulando...")
                self.processing_report["skipped_orders"] += 1
                self.processing_report["errors"].append({
                    "order_number": order.get("number"),
                    "reason": "ContractId não encontrado",
                    "details": "Order não possui contractId válido"
                })
                continue
            
            if not consumer_unit_id:
                print(f"❌ Order sem consumerUnitId, pulando...")
                self.processing_report["skipped_orders"] += 1
                self.processing_report["errors"].append({
                    "order_number": order.get("number"),
                    "reason": "ConsumerUnitId não encontrado",
                    "details": "Order não possui consumerUnitId válido"
                })
                continue
            
            if not service_type_id:
                print(f"❌ Order sem serviceTypeId, pulando...")
                self.processing_report["skipped_orders"] += 1
                self.processing_report["errors"].append({
                    "order_number": order.get("number"),
                    "reason": "ServiceTypeId não encontrado",
                    "details": "Order não possui serviceTypeId válido"
                })
                continue
            
            # Prepara dados da ordem para criação
            order_data = {
                "number": str(order.get("number")),
                "origin": "Importação",
                "note": order.get("note"),
                "attachments": order.get("attachments", []),
                "closedAt": order.get("closedAt"),
                "contractId": order.get("contractId"),
                "consumerUnitId": consumer_unit_id,
                "serviceTypeId": service_type_id,
                "statusId": order.get("statusId") or "a824fca8-ae83-4d11-aec6-ba2a11aa4677"
            }
            
            # Remove campos auxiliares
            order_data.pop("_service_type_name", None)
            order_data.pop("_installation", None)
            
            # Cria a ordem
            if self.create_order(order_data):
                success_count += 1
                self.processing_report["created_orders"] += 1
            else:
                self.processing_report["skipped_orders"] += 1
                self.processing_report["errors"].append({
                    "order_number": order.get("number"),
                    "reason": "Erro ao criar Order",
                    "details": "Falha na criação da ordem na API"
                })
        
        print(f"✅ {success_count}/{len(orders)} Orders processadas com sucesso")
        return success_count > 0

    def generate_final_report(self):
        """Gera relatório final do processamento."""
        print("\n" + "="*60)
        print("📊 RELATÓRIO FINAL DO PROCESSAMENTO")
        print("="*60)
        print(f"📋 Total de Orders processadas: {self.processing_report['total_orders']}")
        print(f"✅ Orders criadas com sucesso: {self.processing_report['created_orders']}")
        print(f"⏭️ Orders puladas: {self.processing_report['skipped_orders']}")
        print(f"❌ Orders com erro: {len(self.processing_report['errors'])}")
        
        if self.processing_report['errors']:
            print("\n🔍 DETALHES DOS ERROS:")
            print("-" * 40)
            for i, error in enumerate(self.processing_report['errors'], 1):
                print(f"{i}. Order: {error['order_number']}")
                print(f"   Motivo: {error['reason']}")
                print(f"   Detalhes: {error['details']}")
                print()
        
        # Estatísticas por motivo
        error_reasons = {}
        for error in self.processing_report['errors']:
            reason = error['reason']
            error_reasons[reason] = error_reasons.get(reason, 0) + 1
        
        if error_reasons:
            print("📈 RESUMO POR MOTIVO DE ERRO:")
            print("-" * 40)
            for reason, count in error_reasons.items():
                print(f"• {reason}: {count} orders")
        
        print("="*60)
    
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
            # Configura logging para este upload específico
            upload_id = upload.get('id', 'unknown')
            self.setup_logging(upload_id)
            
            try:
                # Reseta o relatório para este upload
                self.processing_report = {
                    "total_orders": 0,
                    "created_orders": 0,
                    "skipped_orders": 0,
                    "errors": [],
                }

                if self.process_upload(upload):
                    processed_count += 1
                # Gera relatório final deste upload antes de atualizar
                self.generate_final_report()
                # Atualiza o upload via endpoint com os números finais
                self.update_upload(upload_id)
            finally:
                # Fecha o logging para este upload
                self.close_logging()
        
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
