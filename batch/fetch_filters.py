import sys
import time

from pymongo import MongoClient
from bson.objectid import ObjectId
from shapely.geometry import MultiPoint

from filtrar_bases import filtrar_bases

start_time = time.time()

current_directory = sys.argv[1]


def get_vertex(base):
    initialMultipoint = []

    for unid in base:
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
    CONNECTION_STRING = "mongodb+srv://aguas:PuDN3fzRGGewBf6U@cluster1.t60la.mongodb.net/aguas-do-rio?retryWrites=true&w=majority"
    # CONNECTION_STRING = "mongodb://localhost:27017"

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


    bases_itr = dbname['base-clients'].find(
        {'baseId':  ObjectId(item['base'])})

    bases = []

    for base in bases_itr:
        bases.append(base)

    print(bases)

    nova_base = filtrar_bases(bases, item)
    
    print(nova_base)

    item['qty_clients'] = len(bases)
    item['qty_filtered'] = len(nova_base)

    update_qty(collection_name, item)

    vertex = get_vertex(nova_base)

    clients = []

    for tmp in nova_base:
        clients.append({'num_ligacao': tmp['NUM_LIGACAO'], 'cidade': tmp['CIDADE'], 'bairro': tmp['NOM_BAIRRO'], 'endereco_completo': tmp['END_LIGACAO'], 'lat': float(
            tmp['COD_LATITUDE']), 'lng': float(tmp['COD_LONGITUDE'])})

    dbname['base-filters'].insert_one({
        'filterId': item['_id'],
        'vertex': vertex,
        'clients': clients
    })

    print('-----')
    print(len(bases))
    print(len(nova_base))
