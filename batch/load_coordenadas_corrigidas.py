import os
import sys
import time

from pymongo import MongoClient
from openpyxl import load_workbook
from datetime import datetime

start_time = time.time()

def get_database():
    CONNECTION_STRING = "mongodb+srv://aguas:PuDN3fzRGGewBf6U@cluster1.t60la.mongodb.net/aguas-do-rio?retryWrites=true&w=majority"
    client = MongoClient(CONNECTION_STRING, maxPoolSize=2000)
    return client['aguas-do-rio']


if __name__ == "__main__":
    dbname = get_database()
    collection_name = dbname['new-coords']

    workbook = load_workbook("/home/tomas/Documentos/Projeto Águas/Tratamento de dados/Scripts python/relatorios/Base_Completa/coordenadas_ajustadas.xlsx", read_only=True)

    wb = workbook["Sheet"]

    objects = []

    for row in wb.iter_rows(values_only=True, min_row=2):
        num_ligacao = row[0]
        endereco_completo = row[1]
        lat_anterior = row[2]
        lng_anterior = row[3]
        lat_posterior = row[4]
        lng_posterior = row[5]

        obj = {
            'num_ligacao': num_ligacao, 
            'endereco_completo': endereco_completo, 
            'lat_anterior': lat_anterior,
            'lng_anterior': lng_anterior,
            'lat_posterior': lat_posterior,
            'lng_posterior': lng_posterior
        }

        objects.append(obj)

    collection_name.insert_many(objects)

