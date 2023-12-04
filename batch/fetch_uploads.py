import os
import sys
import time

from pymongo import MongoClient
from openpyxl import load_workbook
from datetime import datetime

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


def include_createdBy_and_createdAt(by, baseId):
    def inner(item):
        item['baseId'] = baseId
        item['createdBy'] = by
        item['createdAt'] = datetime.now()

        return item

    return inner


def update_qty_clients(collection_name, item):
    collection_name.update_one({'_id': item['_id']}, {
        '$set': {'qty_clients': item['qty_clients']}
    })


def validate(collection_name, item):
    collection_name.update_one({'_id': item['_id']}, {
        '$set': {'status': 'valid'}})
    exit()


def invalidate(collection_name, item, message):
    collection_name.update_one({'_id': item['_id']}, {
        '$set': {'status': 'invalid', 'invalidation': message}})
    exit()


def get_database():
    # CONNECTION_STRING = "mongodb+srv://aguas:PuDN3fzRGGewBf6U@cluster1.t60la.mongodb.net/aguas-do-rio?retryWrites=true&w=majority"
    # CONNECTION_STRING = "mongodb://localhost:27017"
    client = MongoClient(CONNECTION_STRING, maxPoolSize=2000)
    print(CONNECTION_STRING)
    return client['aguas-do-rio']


if __name__ == "__main__":
    print("MAIN")
    dbname = get_database()
    collection_name = dbname['uploads']

    item_details = collection_name.find(
        {'status': 'waiting'}).sort('createdAt', 1).limit(1)    

    try:
        item = item_details.next()
    except:
        exit()

    print(item)

    collection_name.update_one({'_id': item['_id']}, {
        '$set': {'status': 'working'}})

    file_path = os.path.join(
        current_directory, 'uploads', item['filename'])

    print(f"Antes de abrir o excel {time.time()}")

    workbook = load_workbook(
        os.path.join(current_directory, 'uploads', item['filename']),
        read_only=True, data_only=True)

    print(f"Depois de abrir o excel {time.time()}")

    sheetnames = workbook.sheetnames

    if "Dados" not in sheetnames:
        invalidate(collection_name, item,
                   'O arquivo não tem uma aba chamada "Dados"')

    cols = []

    for col in workbook['Dados'][1]:
        if col.value is None:
            break
        cols.append(col.value.strip())

    if len(cols_standard) != len(cols):
        print(f"len(cols_standard): {len(cols_standard)} len(cols): {len(cols)}")
        invalidate(collection_name, item,
                   'Colunas do arquivo fora do padrão adotado')

    for i, std in enumerate(cols_standard):
        if std.lower() != cols[i].lower():
            invalidate(collection_name, item,
                       f'Coluna esperada {std} coluna encontrada {cols[i]}')

    objects = []

    print(f"Antes de carregar os objetos {time.time()}")

    for row in workbook['Dados'].iter_rows(values_only=True, min_row=2):
        if row[0] is None:
            break
        
        obj = {}

        for i, col in enumerate(cols_standard):
            col = "_".join(col.split(' '))
            obj[col] = row[i]

        objects.append(obj)

    objects = list(
        map(include_createdBy_and_createdAt('root', item['_id']), objects))

    print(f"Depois de carregar os objetos {time.time()}")

    dbname['base-clients'].insert_many(objects)

    print("--- %s seconds ---" % (time.time() - start_time))

    item['qty_clients'] = len(objects)
    update_qty_clients(collection_name, item)
    validate(collection_name, item)
