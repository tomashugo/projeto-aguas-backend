import sys
import time

from pymongo import MongoClient
from bson.objectid import ObjectId

from filtrar_bases import filtrar_bases

start_time = time.time()

current_directory = sys.argv[1]


def get_database():
    CONNECTION_STRING = "mongodb+srv://aguas:PuDN3fzRGGewBf6U@cluster1.t60la.mongodb.net/aguas-do-rio?retryWrites=true&w=majority"
    client = MongoClient(CONNECTION_STRING, maxPoolSize=2000)
    return client['aguas-do-rio']


if __name__ == "__main__":
    dbname = get_database()
    collection_name = dbname['filters']

    item_details = collection_name.find(
        {'roteirizado': False}).sort('createdAt', 1).limit(1)

    item = item_details.next()

    bases_itr = dbname['base-clients'].find(
        {'baseId':  ObjectId(item['base'])})

    bases = []

    for base in bases_itr:
        bases.append(base)

    nova_base = filtrar_bases(bases, item)

    print('-----')
    print(len(bases))
    print(len(nova_base))
