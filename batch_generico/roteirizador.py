import requests
import json
from openpyxl import load_workbook
from get_prioridade import get_prioridade
import os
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

hash_coordenadas = {}

sheets = ['Dados - Geral', 'Dados - Primárias', 'Dados - Comunidade', 'Dados - Comunicação','Dados - CMB']

hash_area_skill = {}
hash_area_skill_cmb = {}
hash_equipe_skills = {}
hash_area_por_cp = {}
hash_nota_prioridade = {}
hash_instalacao_lat_lng = {}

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
  hash_area_por_cp[item['cp']] = item['area']

## fim create hash area_por_cp - OK

## init coordenada telemedidos - OK 

collection_name = dbname['coordenadas-telemedidos']
coordenadas_telemedidos_fetch = collection_name.find({})

for item in coordenadas_telemedidos_fetch:
  instalacao = item['instalacao']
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

collection_name = dbname['base-clients']
base_clients_fetch = collection_name.find({'baseId': upload['_id']})

base_clients = []

for item in base_clients_fetch:
  base_clients.append(item)


jobs = []
ausencia_coordenadas = []

for i, item in enumerate(base_clients):
  direcionamento = item['DIRECIONAMENTO'].strip()
  nota_de_servico = item['NOTA']
  instalacao = item['INSTALAÇÃO']
  cp = item['CP'].strip()

  print(f"direcionamento: {direcionamento}")
  print(f"nota_de_servico: {nota_de_servico}")
  print(f"instalacao: {instalacao}")
  print(f"cp: {cp}")

  endereco = [item['ENDEREÇO'], item['BAIRRO'], item['MUNICIPIO']]

  endereco = list(filter(lambda x: not x is None, endereco))
  endereco = list(map(lambda x: x.strip(), endereco))
  endereco = " ".join(endereco)

  # try:
  #   endereco = f"{item['ENDEREÇO'].strip()} {item['BAIRRO'].strip()} {item['MUNICIPIO'].strip()}"
  # except:
  #   continue
  
  print("depois")

  prioridade = get_prioridade(direcionamento, hash_nota_prioridade)

  try:
    area = hash_area_por_cp[cp]
    area = area.split('-')[0].strip()
  except:
    if cp.startswith('SMMI'):
      area = 'ITRON'

  if area in ['BOTAFOGO','MACACOS','RIO DAS PEDRAS','TUIUTI','TABAJARA','ALEMAO','BARRA DA TIJUCA']:
    area = 'COMUNIDADES**'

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
  
  if area == 'EDEN':
    area = 'ROSALI 1'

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

  if area == 'TOMAZINHO':
    area = 'ROSALI 1'

  if area.startswith('VILAR DOS TELES'):
    area = 'BELFORD ROXO'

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
      if area in sk['condition'][0]['area'] and direcionamento in sk['condition'][0]['direcionamento']:
        skill = sk['id']
     
    # area não existe e direcionamento existe
    if not 'area' in keys and 'direcionamento' in keys:
      if direcionamento in sk['condition'][0]['direcionamento']:
        skill = sk['id']      

    # verificar se tem alguma condição de exclusão que invalide este skill
    if 'excluir' in keys and skill != -1:        
      for excluir in sk['condition'][0]['excluir']:
        if 'area' in list(excluir.keys()):
          if area in excluir['area']:
            skill = -1
        if 'direcionamento' in list(excluir.keys()):
          if direcionamento in excluir['direcionamento']:
            skill = -1              

    if skill != -1:
      break # break no loop de skills no primeiro skill que for encontrado e que satisfaça as condições


  print(f"prioridade: {prioridade}, area: {area}, direcionamento: {direcionamento}, skill: {skill}")
  # input('...')
  
  if skill != -1:
    try:
      jobs.append({"id": (i+1), "description": f"{nota_de_servico},{instalacao}" , "service": 300, "delivery": [1], "skills": [skill], "priority": prioridade, "location": [hash_instalacao_lat_lng[str(instalacao)]['lng'], hash_instalacao_lat_lng[str(instalacao)]['lat']]})
    except:
      if not endereco is None:
        endereco = endereco.split(' ')
        endereco = list(map(lambda x: x.strip(), endereco))
        # endereco = " ".join(endereco)

        print('xxxx')
        print(endereco)
        # input('...')

        endereco = "%20".join(endereco)
        endereco = f'https://maps.googleapis.com/maps/api/geocode/json?address={endereco}&key=AIzaSyAkXmdY_UYjmDnrVqGpeiHwqWPeANggV1Y'
        resp = requests.get(endereco)
        resp = resp.json()

        if resp['status'] == 'OK':      
          coordinates = resp['results'][0]['geometry']['location']
          jobs.append({"id": (i+1), "description": f"{nota_de_servico},{instalacao}" , "service": 300, "delivery": [1], "skills": [skill], "priority": prioridade, "location": [coordinates['lng'], coordinates['lat']]})


          if not instalacao is None:
            dbname['coordenadas-telemedidos'].insert_one({
              'instalacao': instalacao,
              'lat': coordinates['lat'],
              'lng': coordinates['lng'],
              'from_google_api': True
            })          


jobs_json = json.dumps(jobs, indent=2)
dados = json.dumps({"vehicles": vehicles, "jobs": jobs}, indent=4)

vroom_url = 'http://localhost:3000'

resp = requests.post(vroom_url, json={"vehicles": vehicles, "jobs": jobs})

if resp.status_code == 200:
  resp = (resp.json())
  print(resp)
  
  dbname['vroom-response'].insert_one({
    'uploadId': upload['_id'],
    'body': resp,
    'createdAt': datetime.now()
  }) 
  
  dbname['uploads'].update_one({'_id': upload['_id']}, {
      '$set': {'roteirizado': True}
  })