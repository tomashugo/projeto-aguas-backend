from shapely import Polygon, LineString
from haversine import haversine, Unit


def get_rede_agua(vertex, base, collection):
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

    itr = collection.find({'$or': conditions})

    redes_aguas = []

    for item in itr:
        redes_aguas.append(item)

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
            if polygon_under_test.intersects(line) and (rede['DIAMETRO'] <= 500.0):
                redes_under_test.append(rede)

        if 'D' in list(rede.keys()):
            if polygon_under_test.intersects(line) and (rede['D'] <= 500.0):
                redes_under_test.append(rede)

    return redes_under_test