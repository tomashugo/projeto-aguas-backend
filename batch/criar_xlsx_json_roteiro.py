from openpyxl import Workbook


def criar_xlsx_json_roteiro(matriculas, roteiro, distancias, coletores, path, qt_notas):
    print(coletores[0])
    json_roteiro = []

    index_coletor = 0

    wb = Workbook()
    ws = wb.active

    ws['A1'] = 'ORDEM'
    ws['B1'] = 'NUM_LIGAÇÃO'
    ws['C1'] = 'CIDADE'
    ws['D1'] = 'BAIRRO'
    ws['E1'] = 'ENDEREÇO_COMPLETO'
    ws['F1'] = 'LAT'
    ws['G1'] = 'LNG'
    ws['H1'] = 'DISTÂNCIA'
    ws['I1'] = 'EQUIPE'
    ws['J1'] = 'COLETOR'

    for i, item in enumerate(roteiro):
        row = i + 2
        ordem = i + 1
        print(matriculas[item])
        num_ligacao = matriculas[item]['num_ligacao']
        cidade = matriculas[item]['cidade']
        bairro = matriculas[item]['bairro']
        endereco_completo = matriculas[item]['endereco_completo']
        lat = matriculas[item]['lat']
        lng = matriculas[item]['lng']

        distancia = 0

        if (i) % qt_notas != 0:
            distancia = distancias[i]

        print(index_coletor)

        ws['A'+str(row)] = ordem
        ws['B'+str(row)] = num_ligacao
        ws['C'+str(row)] = cidade
        ws['D'+str(row)] = bairro
        ws['E'+str(row)] = endereco_completo
        ws['F'+str(row)] = lat
        ws['G'+str(row)] = lng
        ws['H'+str(row)] = distancia
        ws['I'+str(row)] = coletores[index_coletor]['equipe']
        ws['J'+str(row)] = coletores[index_coletor]['coletor']

        json_roteiro.append({
            'num_ligacao': num_ligacao,
            'cidade': cidade,
            'bairro': bairro,
            'endereco_completo': endereco_completo,
            'lat': lat,
            'lng': lng,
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
