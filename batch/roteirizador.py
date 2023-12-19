import sys
import os
from pymongo import MongoClient
from osrm import osrm_raw_table
from fazer_roteiro import fazer_roteiro
from criar_xlsx_json_roteiro import criar_xlsx_json_roteiro
from check_roteiro_outlier import check_roteiro_outlier

if 'MONGO_URL' in list(os.environ.keys()):
    CONNECTION_STRING = os.environ['MONGO_URL']
else:
    CONNECTION_STRING = "mongodb://localhost:27017/aguas-do-rio"

path = sys.argv[1]

def get_database():
    client = MongoClient(CONNECTION_STRING, maxPoolSize=2000)
    return client['aguas-do-rio']

def update_roteirizado(collection_name, item):
    collection_name.update_one({'_id': item['_id']}, {
        '$set': {'roteirizado': True}
    })

def update_qty_roteiro(collection_name, item):
    collection_name.update_one({'_id': item['_id']}, {
        '$set': {'qty_roteiro': item['qty_roteiro']}
    })

def update_base_filter_roteiro(collection_name, item, roteiro):
    collection_name.update_one({'_id': item['_id']}, {
        '$set': {'roteiro': roteiro}
    })

def update_base_filter_outliers(collection_name, item, coletores_outlier):
    collection_name.update_one({'_id': item['_id']}, {
        '$set': {'outliers': coletores_outlier}
    })


dbname = get_database()
filters_collection = dbname['filters']

filter_details = filters_collection.find(
    {'roteirizado': False, 'lig_ref': {'$ne': None}}).sort('createdAt', 1).limit(1)

try:
    filter = filter_details.next()
except:
    exit()

base_filters_collection = dbname['base-filters']

base_filter_details = base_filters_collection.find({
    'filterId': filter['_id']
})

try:
    base_filter = base_filter_details.next()
except:
    exit()


matriculas = base_filter['clients']
coletores = []

for coletor in filter['dados_coletores'].split('\n'):
    if coletor != '':
        coletor = coletor.split(',')
        coletores.append({'equipe': coletor[0], 'coletor': coletor[1]})

coords = []

for item in matriculas:
    coords.append(f"{item['COD_LONGITUDE']},{item['COD_LATITUDE']}")

coords = ";".join(coords)
distancias = osrm_raw_table(coords)

print("depois osrm_raw_table")

candidatos_matriculas_roteirizadas = []
candidatos_distancias_roteiros = []
candidatos_distancias = []

matriculas_roteirizadas, distancias_roteiro = fazer_roteiro(matriz_distancias=distancias,
                                                            matriculas=matriculas, matricula_inicio=filter[
                                                                'lig_ref'],
                                                            qt_coletores=len(coletores), qt_notas=int(filter['qt_notas']))

candidatos_matriculas_roteirizadas.append(matriculas_roteirizadas)
candidatos_distancias_roteiros.append(distancias_roteiro)

path = os.path.join(path, "xlsx", filter['baseOriginalName'].split('.')[0] + '-' + str(filter['_id']) + ".xlsx")


roteiro = criar_xlsx_json_roteiro(matriculas,
                                  matriculas_roteirizadas, distancias_roteiro, coletores, path, qt_notas=int(filter['qt_notas']))

coletores_outlier = check_roteiro_outlier(matriculas_roteirizadas, distancias_roteiro, coletores, qt_notas=int(filter['qt_notas']))


filter['qty_roteiro'] = len(matriculas_roteirizadas)

update_roteirizado(filters_collection, filter)
update_qty_roteiro(filters_collection, filter)
update_base_filter_roteiro(base_filters_collection, base_filter, roteiro)
update_base_filter_outliers(base_filters_collection, base_filter, coletores_outlier)
