MAX_DIST = 200

def check_roteiro_outlier(roteiro, distancias, coletores, qt_notas):
    coletores_outlier = []
    coletores_outlier_counter = {}

    index_coletor = 0

    for i, item in enumerate(roteiro):
        distancia = 0

        if (i) % qt_notas != 0:
            distancia = distancias[i]

        if distancia > MAX_DIST:
            coletor = coletores[index_coletor]['coletor']
            coletores_outlier.add(coletor)

            if coletor in list(coletores_outlier_counter.keys()):
                coletores_outlier_counter[coletor] += 1
            else:
                coletores_outlier_counter[coletor] = 0

        if (i+1) % qt_notas == 0:
            index_coletor += 1


    for coletor in list(coletores_outlier_counter.keys()):
        if coletores_outlier_counter[coletor] > 1:
            coletores_outlier.append(coletor)

    return coletores_outlier
