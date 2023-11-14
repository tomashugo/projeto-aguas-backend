from openpyxl import Workbook


cols_standard = ['NUM_LIGACAO', 'SUPERINTENDENCIA', 'CIDADE', 'NOM_BAIRRO', 'REFERENCIA', 'DATA_BASE', 'END_LIGACAO', 'NOM_LOGRADOURO', 'NRO',
                 'DSC_COMPLEMENTO', 'COD_LATITUDE', 'COD_LONGITUDE', 'FONTE_COORD', 'TIPO_LIGACAO', 'DAT_LEITURA', 'DSC_OCORRENCIA', 'VALIDA_LEITURA', 'TIPO_ENTREGA',
                 'NUM_NOTA FISCAL', 'DAT VENC', 'DIAS_VENC', 'NOM_CLIENTE', 'NUM_DOC_1', 'SIT_LIG', 'TARIFA POP', 'DEBITO_AUTOMATICO', 'FLAG_CLIENTE_NUNCA_PAGOU', 'UTILIZACAO',
                 'TIPO_FATURAMENTO', 'TOTAL_ECO', 'QTD_ECONOMIAS_RES', 'QTD_ECONOMIAS_COM', 'QTD_ECONOMIAS_IND', 'QTD_ECONOMIAS_PUB', 'QTD_ECONOMIAS_OUT', 'CATEGORIA',
                 'SUB_CATEGORIA', 'RESIDENCIAL_SOCIAL', 'CLASSIFICACAO', 'QTD CONTAS',	'VENCIDO',	'A VENCER',	'ULTIMO STATUS', 'LIDER', 'COLETOR']


def criar_xlsx_json_roteiro(matriculas, roteiro, distancias, coletores, path, qt_notas):
    print(coletores[0])
    json_roteiro = []

    index_coletor = 0

    wb = Workbook()
    ws = wb.active

    # ws['A1'] = 'ORDEM'
    # ws['B1'] = 'NUM_LIGAÇÃO'
    # ws['C1'] = 'CIDADE'
    # ws['D1'] = 'BAIRRO'
    # ws['E1'] = 'ENDEREÇO_COMPLETO'
    # ws['F1'] = 'LAT'
    # ws['G1'] = 'LNG'
    # ws['H1'] = 'DISTÂNCIA'
    # ws['I1'] = 'EQUIPE'
    # ws['J1'] = 'COLETOR'

    ws.append(cols_standard)

    for i, item in enumerate(roteiro):
        row = i + 2
        ordem = i + 1

        obj = []

        for col in cols_standard[:-2]:
            obj.append(matriculas[item][col])

        # num_ligacao = matriculas[item]['num_ligacao']
        # cidade = matriculas[item]['cidade']
        # bairro = matriculas[item]['bairro']
        # endereco_completo = matriculas[item]['endereco_completo']
        # lat = matriculas[item]['lat']
        # lng = matriculas[item]['lng']

        distancia = 0

        if (i) % qt_notas != 0:
            distancia = distancias[i]

        print(index_coletor)

        # ws['A'+str(row)] = ordem
        # ws['B'+str(row)] = num_ligacao
        # ws['C'+str(row)] = cidade
        # ws['D'+str(row)] = bairro
        # ws['E'+str(row)] = endereco_completo
        # ws['F'+str(row)] = lat
        # ws['G'+str(row)] = lng
        obj.append(coletores[index_coletor]['equipe'])
        obj.append(coletores[index_coletor]['coletor'])
        # obj.append(distancia)
        # ws['H'+str(row)] = distancia
        # ws['I'+str(row)] = coletores[index_coletor]['equipe']
        # ws['J'+str(row)] = coletores[index_coletor]['coletor']

        ws.append(obj)

        json_roteiro.append({
            'num_ligacao': matriculas[item]['NUM_LIGACAO'],
            'cidade': matriculas[item]['CIDADE'],
            'bairro': matriculas[item]['NOM_BAIRRO'],
            'endereco_completo': matriculas[item]['NOM_LOGRADOURO'],
            'lat': matriculas[item]['COD_LATITUDE'],
            'lng': matriculas[item]['COD_LONGITUDE'],
            'equipe': coletores[index_coletor]['equipe'],
            'coletor': coletores[index_coletor]['coletor']
        })

        if (i+1) % qt_notas == 0:
            index_coletor += 1

    wb.save(path)
    wb.close()

    # jsonFile = open(f"polyline.json", "w")
    # jsonFile.write(json.dumps(json_roteiro))
    # jsonFile.close()

    return json_roteiro
