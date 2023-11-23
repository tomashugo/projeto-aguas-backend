from shapely import Polygon, LineString
from haversine import haversine, Unit


def filtro_rede_only(vertex, base, collection):
    superintendencias = set()

    for item in base:
        try:
            if item['SUPERINTENDENCIA'] == 'BAIXADA 01':
                item['SUPERINTENDENCIA'] = 'BAIXADA 1'

            if item['SUPERINTENDENCIA'] == 'BAIXADA 02':
                item['SUPERINTENDENCIA'] = 'BAIXADA 2'

            superintendencias.add(item['SUPERINTENDENCIA'])
        except:
            print(item)
            input('...')


    conditions = []

    for item in list(superintendencias):
        conditions.append({'SUPERINTEN': item})

    print(conditions)

    itr = collection.find({'$or': conditions})

    redes_aguas = []

    for item in itr:
        redes_aguas.append(item)

    print(f"redes_agua: {len(redes_aguas)}")

    vertex_points = []

    for p in vertex:
        vertex_points.append([p['lat'], p['lng']])

    polygon_under_test = Polygon(vertex_points)

    redes_under_test = []

    for rede in redes_aguas:
        coords = []

        for coord in rede['coordenadas']:
            coords.append((coord['lat'], coord['lng']))

        line = LineString(coords)
        
        if 'DIAMETRO' in list(rede.keys()):
            if polygon_under_test.intersects(line) and (rede['DIAMETRO'] <= 250.0):
                redes_under_test.append(rede)

        if 'D' in list(rede.keys()):
            if polygon_under_test.intersects(line) and (rede['D'] <= 250.0):
                redes_under_test.append(rede)

    print(f"redes under test: {len(redes_under_test)}")

    base_de_retorno = []

    for item_base in base:
        latitude_cliente = item_base['COD_LATITUDE']
        longitude_cliente = item_base['COD_LONGITUDE']

        for rede in redes_under_test:
            coordenadas = rede['coordenadas']
            to_break = False

            for coord in coordenadas:
                # print(coordenadas)
                lat_rede = coord['lat']
                lng_rede = coord['lng']

                if haversine((latitude_cliente, longitude_cliente), (lat_rede, lng_rede),unit=Unit.METERS) <= 55.0:
                    base_de_retorno.append(item_base)
                    to_break = True
                    break
            
            if to_break == True:
                break

    return base_de_retorno, len(base), len(base_de_retorno), redes_under_test