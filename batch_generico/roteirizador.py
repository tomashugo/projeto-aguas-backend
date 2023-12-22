import requests
import json
from openpyxl import Workbook
from get_prioridade import get_prioridade
import os
import sys
from datetime import datetime
from pymongo import MongoClient

if 'DATABASE_NAME' in list(os.environ.keys()):
    DATABASE_NAME = os.environ['DATABASE_NAME']
else:
    DATABASE_NAME = 'light-manutencao-telemetria'

if 'MONGO_URL' in list(os.environ.keys()):
    CONNECTION_STRING = os.environ['MONGO_URL']
else:
    CONNECTION_STRING = "mongodb://localhost:27017/aguas-do-rio"

def get_database():
  client = MongoClient(CONNECTION_STRING, maxPoolSize=2000)
  print(CONNECTION_STRING)
  return client[DATABASE_NAME]

current_directory = sys.argv[1]

hash_coordenadas = {}

sheets = ['Dados - Geral', 'Dados - Primárias', 'Dados - Comunidade', 'Dados - Comunicação','Dados - CMB']

hash_area_skill = {}
hash_area_skill_cmb = {}
hash_equipe_skills = {}
hash_area_por_cp = {}
hash_nota_prioridade = {}
hash_instalacao_lat_lng = {}
hash_base = {}

## init create vehicles json - OK

dbname = get_database()
collection_name = dbname['vehicles']

vehicles_fetch = collection_name.find({})

vehicles = []

for item in vehicles_fetch:
  item = {"id": item['id'], "capacity": item['capacity'], "start": item['start'], "end": item['end'], "skills": item['skills']}
  vehicles.append(item)

## end create vehicles json - OK

## init create hash prioridade - OK

collection_name = dbname['prioridades']

prioridades_fetch = collection_name.find({})

for item in prioridades_fetch:
  hash_nota_prioridade[item['tipo_de_nota']] = item['prioridade']

## fim create hash prioridade - OK

## init create hash area_por_cp - OK

collection_name = dbname['cp-area']

cp_area_fetch = collection_name.find({})

for item in cp_area_fetch:
  try:
    hash_area_por_cp[item['cp']] = item['area']
  except:
    print(item)
    input('...')

## fim create hash area_por_cp - OK

## init coordenada telemedidos - OK 

collection_name = dbname['coordenadas-telemedidos']
coordenadas_telemedidos_fetch = collection_name.find({})

for item in coordenadas_telemedidos_fetch:
  instalacao = str(item['instalacao'])
  lat = item['lat']
  lng = item['lng']

  hash_instalacao_lat_lng[instalacao] = {'lat': lat, 'lng': lng}

## end coordenadas telemedidos - OK

collection_name = dbname['skills']
skills_fetch = collection_name.find({})

skills = []

for item in skills_fetch:
  skills.append(item)

## init leitura do espelho para criação do jobs.json

collection_name = dbname['uploads']
uploads = collection_name.find({'roteirizado': None, 'status': 'valid'}).sort('createdAt', 1).limit(1)

try:
    upload = uploads.next()
except:
    exit()

collection_name.update_one({'_id': upload['_id']}, {
      '$set': {'status': 'routing'}})

collection_name = dbname['base-clients']
base_clients_fetch = collection_name.find({'baseId': upload['_id']})

base_clients = []

for item in base_clients_fetch:
  base_clients.append(item)

jobs = []
ausencia_coordenadas = []
instalacoes_nao_roteirizadas = []

for i, item in enumerate(base_clients):
  direcionamento = item['DIRECIONAMENTO'].strip()
  nota_de_servico = item['NOTA']
  instalacao = item['INSTALAÇÃO']
  cp = str(item['CP']).strip()
  cmb = str(item['CMB']).strip()


  print(f"direcionamento: {direcionamento}")
  print(f"nota_de_servico: {nota_de_servico}")
  print(f"instalacao: {instalacao}")
  print(f"cp: {cp}")

  endereco = [item['ENDEREÇO'], item['BAIRRO'], item['MUNICÍPIO']]

  endereco = list(filter(lambda x: not x is None, endereco))
  endereco = list(map(lambda x: x.strip(), endereco))
  endereco = " ".join(endereco)

  if not instalacao is None:
    hash_base[str(instalacao)] = {
      'direcionamento': direcionamento,
      'cp': cp,
      'endereco': endereco
    }

  print("depois")  

  prioridade = get_prioridade(direcionamento, hash_nota_prioridade)

  area = 'NaoPreenchida'

  try:
    area = hash_area_por_cp[cp]

    if area in ['BOTAFOGO', 'MACACOS', 'RIO DAS PEDRAS', 'TUIUTI', 'BABILONIA', 'TABAJARA', 'ALEMAO', 'BARRA DA TIJUCA', 'TAQUARA - PAC', 'TAQUARA', 'BOTAFOGO - PAC', 'PALMARES - PAC'] or 'COMUNIDADE' in area:
      area = 'COMUNIDADES**'

    area = area.split('-')[0].strip()
  except:
    if cp.startswith('SMMI'):
      area = 'ITRON'

  if area.startswith('AREIA BRANCA'):
    area = 'AREIA BRANCA'

  if area.startswith('CABUCU'):
    area = 'CABUCU'

  if area.startswith('CARMARI'):
    area = 'CARMARI'

  if area.startswith('COSMOS'):
    area = 'COSMOS'

  if area.startswith('CAMPO GRANDE'):
    area = 'COSMOS'
  
  # if area == 'EDEN':
  #   area = 'ROSALI 1'

  if area == 'GARDENIA':
    area = 'GARDENIA AZUL'

  if area == 'NOVA IGUACU 1':
    area = 'NOVA IGUAÇU 1'

  if area == 'NOVA IGUACU 2':
    area = 'NOVA IGUAÇU 2'

  if area == 'NILOPOLIS':
    area = 'NILÓPOLIS'
  
  if area.startswith('REALENGO'):
    area = 'REALENGO'

  if area.startswith('VILAR DOS TELES'):
    area = 'VILAR DOS TELES'

  if area == 'VIGARIO GERAL':
    area = 'VIGÁRIO'

  skill = -1

  for sk in skills:
    keys = list(sk['condition'][0].keys())

    # workarounds
    if direcionamento in ['UC S/COMUNICAÇÃO','CS S/COMUNICAÇÃO'] and area != 'COMUNIDADES**':
      skill = 46
      break

    # area existe e direcionamento nao existe
    if 'area' in keys and not 'direcionamento' in keys:
      if area in sk['condition'][0]['area']:
        skill = sk['id']      
      
    # area e direcionamento existem
    if 'area' in keys and 'direcionamento' in keys:
      if area in sk['condition'][0]['area'] and (direcionamento in sk['condition'][0]['direcionamento'] or ('NOTAS CMB' in sk['condition'][0]['direcionamento'] and cmb.startswith('CMB_'))):
        skill = sk['id']
     
    # area não existe e direcionamento existe
    if not 'area' in keys and 'direcionamento' in keys:
      if direcionamento in sk['condition'][0]['direcionamento'] or ('NOTAS CMB' in sk['condition'][0]['direcionamento'] and cmb.startswith('CMB_')):
        skill = sk['id']      

    # if nota_de_servico == 1404079461:
    #   print(area)
    #   print(f"antes do excluir: {skill}")
    #   print(sk)
    #   input('...')

    # verificar se tem alguma condição de exclusão que invalide este skill
    if 'excluir' in keys and skill != -1:        
      for excluir in sk['condition'][0]['excluir']:
        if 'area' in list(excluir.keys()):
          if area in excluir['area']:
            skill = -1
        if 'direcionamento' in list(excluir.keys()):
          if direcionamento in excluir['direcionamento'] or ('NOTAS CMB' in excluir['direcionamento'] and cmb.startswith('CMB_')):
            # print(sk)
            # print(f"{nota_de_servico},{instalacao}")
            # input('...')
            skill = -1         
    
    # if nota_de_servico == 1404079461:
    #   print(f"depois do excluir: {skill}")
    #   input('...')

    if skill != -1:
      break # break no loop de skills no primeiro skill que for encontrado e que satisfaça as condições


  if skill == -1:
    if cp.startswith('SMLC') or area.startswith('SMLC'):
      skill = 60
    else:
      instalacoes_nao_roteirizadas.append(
        {'motivo': 'Não foi possível identificar o skill necessário para o serviço', 'instalacao': instalacao, 'nota_de_servico': nota_de_servico, 'cp': cp, 'direcionamento': direcionamento, 'endereco': endereco}
      )
      
  print(f"prioridade: {prioridade}, area: {area}, direcionamento: {direcionamento}, skill: {skill}")
  
  if skill != -1:
    try:
      jobs.append({"id": (i+1), "description": f"{nota_de_servico},{instalacao}" , "service": 300, "delivery": [1], "skills": [skill], "priority": prioridade, "location": [hash_instalacao_lat_lng[str(instalacao)]['lng'], hash_instalacao_lat_lng[str(instalacao)]['lat']]})
    except:
      if not endereco is None:
        endereco_google = endereco.split(' ')
        endereco_google = list(map(lambda x: x.strip(), endereco_google))

        endereco_google = "%20".join(endereco_google)
        endereco_google = f'https://maps.googleapis.com/maps/api/geocode/json?address={endereco_google}&key=AIzaSyAkXmdY_UYjmDnrVqGpeiHwqWPeANggV1Y'
        resp = requests.get(endereco_google)
        resp = resp.json()

        if resp['status'] == 'OK':      
          insert_coord = False

          for address_component in resp['results'][0]['address_components']:
            if 'administrative_area_level_1' in address_component['types'] and address_component['short_name'] == 'RJ':
              insert_coord = True
          

          if insert_coord:
            coordinates = resp['results'][0]['geometry']['location']
            jobs.append({"id": (i+1), "description": f"{nota_de_servico},{instalacao}" , "service": 300, "delivery": [1], "skills": [skill], "priority": prioridade, "location": [coordinates['lng'], coordinates['lat']]})
            print(f"Coordenada será aproveitada")
          else:
            print(f"Coordenada não será aproveitada: {resp['results'][0]['address_components']}")
            # input('...')


          if not instalacao is None and insert_coord:
            dbname['coordenadas-telemedidos'].insert_one({
              'instalacao': instalacao,
              'lat': coordinates['lat'],
              'lng': coordinates['lng'],
              'from_google_api': True
            })          
        else:
          instalacoes_nao_roteirizadas.append(
            {'motivo': 'Não foi possível identificar coordenada do cliente', 'instalacao': instalacao, 'nota_de_servico': nota_de_servico, 'cp': cp, 'direcionamento': direcionamento, 'endereco': endereco}
          )

jobs_json = json.dumps(jobs, indent=2)
dados = json.dumps({"vehicles": vehicles, "jobs": jobs}, indent=4)

vroom_url = 'http://64.23.130.86:3000'

resp = requests.post(vroom_url, json={"vehicles": vehicles, "jobs": jobs})

workbook = Workbook()
ws = workbook.create_sheet('Roteiro')

del workbook['Sheet']

ws_errors = workbook.create_sheet('NãoRoteirizados')

ws = workbook['Roteiro']

ws.append([
  'Ordem',
  'Equipe',
  'Nota',
  'Instalação',
  'Direcionamento',
  'CP',
  'Endereco',
  'Lat',
  'Lng',
  'Tempo de Deslocamento'
])

print(resp.status_code)
print(resp.json())

if resp.status_code == 200:
  resp = (resp.json())
  print(resp)

  for item in resp['routes']:
    vehicle = item['vehicle']
    steps = item['steps']

    actualVehicle = -1
    order = 1

    for step in steps:
      if step['type'] == 'job':
        location = step['location']
        description = step['description'].split(",")
        duration = step['duration']

        nota = description[0]
        instalacao = description[1]
        lat = location[1]
        lng = location[0] 
        tempo_deslocamento = duration/60

        if vehicle != actualVehicle:
          order = 1
          actualVehicle = vehicle

        print(f"Equipe: {vehicle}, Nota: {nota}, Instalação: {instalacao}, Lat: {lat}, Lng: {lng}, Tempo de deslocamento: {tempo_deslocamento}")

        if not instalacao is None:
          direcionamento = hash_base[str(instalacao)]['direcionamento']
          cp = hash_base[str(instalacao)]['cp']
          endereco = hash_base[str(instalacao)]['endereco']

        ws.append([
          order,
          vehicle,
          nota,
          instalacao,
          direcionamento,
          cp,
          endereco,
          lat,
          lng,
          tempo_deslocamento
        ])

        order += 1
  

  dbname['vroom-response'].insert_one({
    'uploadId': upload['_id'],
    'body': resp,
    'createdAt': datetime.now()
  }) 
  
  dbname['uploads'].update_one({'_id': upload['_id']}, {
      '$set': {'roteirizado': True}
  })
  
  ws_errors.append([
    'Motivo',
    'Instalação',
    'Nota de Serviço',
    'Cp',
    'Direcionamento',
    'Endereço'
  ])

  for item in instalacoes_nao_roteirizadas:
    ws_errors.append([
      item['motivo'],
      item['instalacao'],
      item['nota_de_servico'],
      item['cp'],
      item['direcionamento'],
      item['endereco']
    ])

  workbook.save(f"{current_directory}/multi-routes/{upload['_id']}.xlsx")