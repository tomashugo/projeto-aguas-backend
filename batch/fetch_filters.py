import sys
import time
import os

from pymongo import MongoClient
from bson.objectid import ObjectId
from shapely.geometry import MultiPoint

from filtrar_bases import filtrar_bases
from filtro_comunidades_online import filtro_comunidades_online
from filtro_ligacoes_dentro_da_base import filtro_ligacoes_dentro_da_base
from filtro_rede_only import filtro_rede_only
from get_rede_agua import get_rede_agua

if 'MONGO_URL' in list(os.environ.keys()):
    CONNECTION_STRING = os.environ['MONGO_URL']
else:
    CONNECTION_STRING = "mongodb://localhost:27017/aguas-do-rio"

start_time = time.time()

current_directory = sys.argv[1]

cols_standard = ['NUM_LIGACAO', 'SUPERINTENDENCIA', 'CIDADE', 'NOM_BAIRRO', 'REFERENCIA', 'DATA_BASE', 'END_LIGACAO', 'NOM_LOGRADOURO', 'NRO',
                 'DSC_COMPLEMENTO', 'COD_LATITUDE', 'COD_LONGITUDE', 'FONTE_COORD', 'TIPO_LIGACAO', 'DAT_LEITURA', 'DSC_OCORRENCIA', 'VALIDA_LEITURA', 'TIPO_ENTREGA',
                 'NUM_NOTA FISCAL', 'DAT VENC', 'DIAS_VENC', 'NOM_CLIENTE', 'NUM_DOC_1', 'SIT_LIG', 'TARIFA POP', 'DEBITO_AUTOMATICO', 'FLAG_CLIENTE_NUNCA_PAGOU', 'UTILIZACAO',
                 'TIPO_FATURAMENTO', 'TOTAL_ECO', 'QTD_ECONOMIAS_RES', 'QTD_ECONOMIAS_COM', 'QTD_ECONOMIAS_IND', 'QTD_ECONOMIAS_PUB', 'QTD_ECONOMIAS_OUT', 'CATEGORIA',
                 'SUB_CATEGORIA', 'RESIDENCIAL_SOCIAL', 'CLASSIFICACAO', 'QTD CONTAS',	'VENCIDO',	'A VENCER',	'ULTIMO STATUS']


def filtrar_comunidades(collection_name, base):
    nova_base = []
    condition = []

    for item in base:
        condition.append({'num_ligacao': item['NUM_LIGACAO']})

    itr = collection_name.find({'$or': condition})

    estao_em_comunidades = []

    for item in itr:
        estao_em_comunidades.append(item['num_ligacao'])

    for item in base:
        if item['NUM_LIGACAO'] not in estao_em_comunidades:
            nova_base.append(item)

    return nova_base, len(base), len(nova_base)


def load_new_coords(collection_name):
    item_details = collection_name.find({})

    coords = {}

    for coord in item_details:
        num_ligacao = coord['num_ligacao']
        if coord['lat_posterior'] != 0 and coord['lng_posterior'] != 0:
            coords[num_ligacao] = {
                'lat_posterior': coord['lat_posterior'], 'lng_posterior': coord['lng_posterior']
            }

    return coords


def get_vertex(base):
    initialMultipoint = []

    for unid in base:
        if not isinstance(unid['COD_LATITUDE'], float) and "," in unid['COD_LATITUDE']:
            unid['COD_LATITUDE'] = ".".join(unid['COD_LATITUDE'].split(','))
            unid['COD_LONGITUDE'] = ".".join(unid['COD_LONGITUDE'].split(','))

        lat = float(unid['COD_LATITUDE'])
        lng = float(unid['COD_LONGITUDE'])

        initialMultipoint.append([lat, lng])

    if len(initialMultipoint) > 2:
        multiponto = MultiPoint(initialMultipoint)

        convex_hull = []

        for coord in multiponto.convex_hull.exterior.coords[:]:
            convex_hull.append({'lat': coord[0], 'lng': coord[1]})

        return convex_hull


def update_qty(collection_name, item):
    collection_name.update_one({'_id': item['_id']}, {
        '$set': {'qty_filtered': item['qty_filtered'], 'qty_clients': item['qty_clients']}
    })


def get_database():
    # CONNECTION_STRING = "mongodb+srv://aguas:PuDN3fzRGGewBf6U@cluster1.t60la.mongodb.net/aguas-do-rio?retryWrites=true&w=majority"
    # CONNECTION_STRING = "mongodb://localhost:27017"
    print(CONNECTION_STRING)
    client = MongoClient(CONNECTION_STRING, maxPoolSize=2000)
    return client['aguas-do-rio']


if __name__ == "__main__":
    dbname = get_database()
    collection_name = dbname['filters']

    item_details = collection_name.find(
        {'roteirizado': False, 'qty_filtered': None}).sort('createdAt', 1).limit(1)

    try:
        item = item_details.next()
    except:
        exit()
    
    print(item)

    bases_itr = dbname['base-clients'].find(
        {'baseId':  ObjectId(item['base'])})

    bases = []

    for base in bases_itr:
        bases.append(base)

    print(f"length bases {len(bases)}")
    print(bases[0])
    print(item)
    nova_base = filtrar_bases(bases, item)

    print(f"nova base: {len(nova_base)}")
    # print(nova_base)
    # input('...')

    item['qty_clients'] = len(bases)
    item['qty_filtered'] = len(nova_base)

    vertex = get_vertex(nova_base)

    clients = []

    for tmp in nova_base:
        obj = {}

        for col in cols_standard:
            col_tmp = "_".join(col.split(' '))
            obj[col] = tmp[col_tmp]
        clients.append(obj)

    new_coords = load_new_coords(dbname['new-coords'])

    qt_ajustada = 0

    for client in clients:
        try:
            if client['FONTE_COORD'].lower() != 'REAMBULACAO ADRCV' and client['FONTE_COORD'].lower() != 'REAMBULACAO VCG' and client['SUPERINTENDENCIA'] != 'LESTE' \
                  and (not client['SUPERINTENDENCIA'].startswith('BAIXADA')) and client['SUPERINTENDENCIA'] != 'RIO NORTE':
                num_ligacao = client['NUM_LIGACAO']
                lat = new_coords[num_ligacao]['lat_posterior']
                lng = new_coords[num_ligacao]['lng_posterior']

                client['COD_LATITUDE'] = lat
                client['COD_LONGITUDE'] = lng

                qt_ajustada = qt_ajustada + 1
        except:
            True

    print(vertex)
    
    clients = filtro_ligacoes_dentro_da_base(vertex, clients)

    print(f"len(clients): {len(clients)} pós filtro_ligacoes_dentro_da_base")

    if item['includeComunidades'] == False:
        clients, antes, depois = filtro_comunidades_online(
            vertex=vertex, base=clients)

        print(f"Clientes antes do filtro: {antes}")
        print(f"Clientes depois do filtro: {depois}")

    # item['includeOnlyRede'] = True

    rede_de_agua = None

    if item['includeOnlyRede'] == True:
        print("dentro do filtro includeOnlyRede")
        clients, antes, depois, rede_de_agua = filtro_rede_only(vertex=vertex, base=clients, collection=dbname['rede-agua'])

        print(f"Clientes antes do filtro: {antes}")
        print(f"Clientes depois do filtro: {depois}")
    else:
        rede_de_agua = get_rede_agua(vertex=vertex, base=clients, collection=dbname['rede-agua'])

    print('-----')
    print(len(bases))
    print(len(clients))
    print(len(list(new_coords.keys())))
    print(qt_ajustada)

    item['qty_filtered'] = len(clients)

    dbname['base-filters'].insert_one({
        'filterId': item['_id'],
        'vertex': vertex,
        'clients': clients,
        'rede_de_agua': rede_de_agua
    })

    update_qty(collection_name, item)
