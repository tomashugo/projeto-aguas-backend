from openpyxl import Workbook


cols_standard = ['NUM_LIGACAO', 'SUPERINTENDENCIA', 'CIDADE', 'NOM_BAIRRO', 'REFERENCIA', 'DATA_BASE', 'END_LIGACAO', 'NOM_LOGRADOURO', 'NRO',
                 'DSC_COMPLEMENTO', 'COD_LATITUDE', 'COD_LONGITUDE', 'FONTE_COORD', 'TIPO_LIGACAO', 'DAT_LEITURA', 'DSC_OCORRENCIA', 'VALIDA_LEITURA', 'TIPO_ENTREGA',
                 'NUM_NOTA FISCAL', 'DAT VENC', 'DIAS_VENC', 'NOM_CLIENTE', 'NUM_DOC_1', 'SIT_LIG', 'TARIFA POP', 'DEBITO_AUTOMATICO', 'FLAG_CLIENTE_NUNCA_PAGOU', 'UTILIZACAO',
                 'TIPO_FATURAMENTO', 'TOTAL_ECO', 'QTD_ECONOMIAS_RES', 'QTD_ECONOMIAS_COM', 'QTD_ECONOMIAS_IND', 'QTD_ECONOMIAS_PUB', 'QTD_ECONOMIAS_OUT', 'CATEGORIA',
                 'SUB_CATEGORIA', 'RESIDENCIAL_SOCIAL', 'CLASSIFICACAO', 'QTD CONTAS',	'VENCIDO',	'A VENCER',	'ULTIMO STATUS', 'LIDER', 'COLETOR', 'SEQUENCIA']


def criar_xlsx_json_roteiro(matriculas, roteiro, distancias, coletores, path, qt_notas):
    print(coletores[0])
    json_roteiro = []

    index_coletor = 0

    wb = Workbook()
    ws = wb.active

    ws.append(cols_standard)

    sequencia = 1

    for i, item in enumerate(roteiro):
        obj = []

        for col in cols_standard[:-3]:
            obj.append(matriculas[item][col])

        distancia = 0

        if (i) % qt_notas != 0:
            distancia = distancias[i]
        else:
            sequencia = 1

        print(index_coletor)

        obj.append(coletores[index_coletor]['equipe'])
        obj.append(coletores[index_coletor]['coletor'])
        obj.append(sequencia)

        sequencia += 1

        ws.append(obj)

        json_roteiro.append({
            'num_ligacao': matriculas[item]['NUM_LIGACAO'],
            'cidade': matriculas[item]['CIDADE'],
            'bairro': matriculas[item]['NOM_BAIRRO'],
            'endereco_completo': matriculas[item]['NOM_LOGRADOURO'],
            'lat': matriculas[item]['COD_LATITUDE'],
            'lng': matriculas[item]['COD_LONGITUDE'],
            'equipe': coletores[index_coletor]['equipe'],
            'coletor': coletores[index_coletor]['coletor'],
            'distancia': distancia
        })

        if (i+1) % qt_notas == 0:
            index_coletor += 1

    wb.save(path)
    wb.close()

    return json_roteiro
