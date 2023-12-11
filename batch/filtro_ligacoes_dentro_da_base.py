from shapely import Polygon, Point


def filtro_ligacoes_dentro_da_base(vertex, base):
    vertex_points = []

    try:
        for p in vertex:
            vertex_points.append([p['lat'], p['lng']])
    except:
        print(vertex)
        input('..')

    polygon_under_test = Polygon(vertex_points)

    nova_base = []

    for item in base:
        lat = float(item['COD_LATITUDE'])
        lng = float(item['COD_LONGITUDE'])

        ponto = Point(lat, lng)

        if polygon_under_test.intersects(ponto):
            nova_base.append(item)

    return nova_base
