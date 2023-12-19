MAX_DIST = 200

def check_roteiro_outlier(roteiro, distancias, coletores, qt_notas):
    coletores_outlier = set()

    index_coletor = 0

    for i, item in enumerate(roteiro):
        distancia = 0

        if (i) % qt_notas != 0:
            distancia = distancias[i]

        if distancia > MAX_DIST:
            coletores_outlier.add(coletores[index_coletor]['coletor'])

        if (i+1) % qt_notas == 0:
            index_coletor += 1

    return list(coletores_outlier)
