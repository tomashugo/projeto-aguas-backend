import traceback


def fazer_roteiro(matriz_distancias, matriculas, matricula_inicio, qt_coletores, qt_notas):
    print(f"matricula inicio {matricula_inicio}")
    quantidade = qt_coletores*qt_notas
    index_inicio = -1
    matriculas_roteirizadas = []
    distancias_roteiro = []

    for index, matricula in enumerate(matriculas):
        if (str(matricula['NUM_LIGACAO']) == str(matricula_inicio)):
            index_inicio = index
            break

    while len(matriculas_roteirizadas) < quantidade:
        matriculas_roteirizadas.append(index_inicio)

        vetor_distancias = matriz_distancias[index_inicio].copy()
        vetor_distancias.sort()

        continuar = True
        inicio_busca = 1

        indice = []

        while continuar and len(matriculas_roteirizadas) < quantidade:
            print(index_inicio)
            print(inicio_busca)

            len_anterior = len(matriculas_roteirizadas)

            try:
                indices = [i for i, x in enumerate(
                    matriz_distancias[index_inicio]) if x == vetor_distancias[inicio_busca]]

                indice = [x for x in indices if x not in matriculas_roteirizadas]

                if len(indice) > 0:
                    continuar = False
                    if len(distancias_roteiro) == 0:
                        distancias_roteiro.append(0)
                    else:
                        distancias_roteiro.append(
                            vetor_distancias[inicio_busca])
                else:
                    continuar = True
                    inicio_busca += 1
            except:
                if len(matriculas_roteirizadas) >= quantidade:
                    break
                print(
                    f"matriculas_roteirizadas {len(matriculas_roteirizadas)} quantidade {quantidade}")
                True

            if len_anterior == len(matriculas_roteirizadas):
                break

        try:
            index_inicio = indice[0]
        except:
            if len(matriculas_roteirizadas) > len(distancias_roteiro):
                distancias_roteiro.insert(0, 0)
            print(len(matriculas_roteirizadas))
            print(len(distancias_roteiro))

    return matriculas_roteirizadas, distancias_roteiro
