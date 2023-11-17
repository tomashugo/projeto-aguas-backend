import os
import json
from pymongo import MongoClient

if 'MONGO_URL' in list(os.environ.keys()):
    CONNECTION_STRING = os.environ['MONGO_URL']
else:
    CONNECTION_STRING = "mongodb://localhost:27017/aguas-do-rio"

client = MongoClient(CONNECTION_STRING, maxPoolSize=2000)
dbname = client['aguas-do-rio']

path = "/home/tomas/dev/data/aria/json_rede_agua"
dir_list = os.listdir(path)
files = list(filter(lambda x: x.split('.')[1] == 'json',dir_list))

for i, file in enumerate(files):
    print(file)
    print(f"{i+1}/{len(files)}")

    f = open(f'{path}/{file}','r')
    data = json.load(f)

    dbname['rede-agua'].insert_many(data)

    f.close()
