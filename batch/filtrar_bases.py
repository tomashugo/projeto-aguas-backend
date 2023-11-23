def filtrar_bases(base, filtro):
    print("ENTROU FILTRAR BASES")
    print(len(base))
    print(filtro)
    filtrado_fonte_coord = []

    for item in base:
        if filtro['analytics'] and item['FONTE_COORD'].lower() == 'ANALYTICS'.lower():
            filtrado_fonte_coord.append(item)

        if filtro['gss'] and item['FONTE_COORD'].lower() == 'GSS'.lower():
            filtrado_fonte_coord.append(item)

        if filtro['leitura'] and item['FONTE_COORD'].lower() == 'LEITURA'.lower():
            filtrado_fonte_coord.append(item)

        if filtro['reambulacao_adrcv'] and item['FONTE_COORD'].lower() == 'REAMBULACAO ADRCV'.lower():
            filtrado_fonte_coord.append(item)

        if filtro['reambulacao_vcg'] and item['FONTE_COORD'].lower() == 'REAMBULACAO VCG'.lower():
            filtrado_fonte_coord.append(item)

    print(f'filtrado_fonte_coord: {len(filtrado_fonte_coord)}')

    filtrado_tipo_ligacao = []

    for item in filtrado_fonte_coord:
        if filtro['hidrometrado'] and item['TIPO_LIGACAO'].lower() == 'HIDROMETRADO'.lower():
            filtrado_tipo_ligacao.append(item)

        if filtro['consumo_fixo'] and item['TIPO_LIGACAO'].lower() == 'CONSUMO FIXO'.lower():
            filtrado_tipo_ligacao.append(item)


    print(f'filtrado_tipo_ligacao: {len(filtrado_tipo_ligacao)}')

    filtrado_situacao_ligacao = []

    for item in filtrado_tipo_ligacao:
        if filtro['ativa'] and item['SIT_LIG'].lower() == 'Ativa'.lower():
            filtrado_situacao_ligacao.append(item)

        if filtro['cortada'] and item['SIT_LIG'].lower() == 'Cortada'.lower():
            filtrado_situacao_ligacao.append(item)

    filtrado_ultimo_status = []

    for item in filtrado_situacao_ligacao:
        if filtro['nao_enviado'] and item['ULTIMO_STATUS'].lower() == 'NAO ENVIADO'.lower():
            filtrado_ultimo_status.append(item)

        if filtro['pendente'] and item['ULTIMO_STATUS'].lower() == 'PENDENTE'.lower():
            filtrado_ultimo_status.append(item)

        if filtro['retorno'] and item['ULTIMO_STATUS'].lower() == 'RETORNO'.lower():
            filtrado_ultimo_status.append(item)

    return filtrado_ultimo_status
