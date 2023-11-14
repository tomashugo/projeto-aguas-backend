import requests
from shapely import Polygon, Point


def filtro_comunidades_online(vertex, base):
    vertex_points = []

    for p in vertex:
        vertex_points.append([p['lat'], p['lng']])

    polygon_under_test = Polygon(vertex_points)

    r = requests.get(
        "https://s3.us-east-1.amazonaws.com/tomashugo.com/poligonos/json_comunidades.json")
    comunidades = r.json()

    comunidades_under_test = []

    for com in comunidades:
        pontos_polygon_comunidade = []
        coordenadas = com['coordenadas']

        for coord in coordenadas:
            pontos_polygon_comunidade.append([coord['lat'], coord['lng']])

        polygon_comunidade = Polygon(pontos_polygon_comunidade)

        if polygon_comunidade.intersects(polygon_under_test):
            comunidades_under_test.append(polygon_comunidade)

    nova_base = []
    marcado_para_sair = []

    for item in base:
        lat = float(item['COD_LATITUDE'])
        lng = float(item['COD_LONGITUDE'])

        ponto = Point(lat, lng)

        for polygon_comunidade in comunidades_under_test:
            if polygon_comunidade.contains(ponto):
                marcado_para_sair.append(item['NUM_LIGACAO'])

    for item in base:
        if item['NUM_LIGACAO'] not in marcado_para_sair:
            nova_base.append(item)

    return nova_base, len(base), len(nova_base)
