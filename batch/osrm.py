import requests

token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyIjp7ImlkIjo4LCJlbWFpbCI6InRvbWFzLmh1Z29AZ21haWwuY29tIiwibmFtZSI6IlRvbcOhcyBIdWdvIFIuIE0uIGRlIEFsbWVpZGEiLCJwYXNzd29yZCI6IiQyYiQxMiR6ZW5JMEt0ZVRqdEt3aUxEcm5mZldPVU9VWm1mM1VLQVdUc1JmSFBIa1lEQ3h6Ri5NWi50cSIsImFjdGl2ZSI6dHJ1ZSwiY29tcGFueUlkIjozLCJyb2xlIjoiUk9PVCIsImxhc3RMb2dpbiI6IjIwMjMtMTAtMTJUMTA6MTE6MDYuMTkyWiIsImNyZWF0ZWRBdCI6IjIwMjMtMDUtMDJUMDA6NTE6MjcuMDM2WiIsImNvbXBhbnkiOnsiaWQiOjMsIm5hbWUiOiJNSiBUZWNub2xvZ2lhIiwiY3JlYXRlZEF0IjoiMjAyMy0wNS0xMVQwMToxOTowNi4yMDJaIn19LCJleHBpcmVzIjoiMjAyMy0xMC0xM1QxNDozMTowOC40OTRaIiwiaWF0IjoxNjk3MTIxMDY4fQ.32FJ_evy9R4ZwGoagdKFnYnp1gwyCeD3-r2gEX7NGkM"


def get_url_raw_table(coords):
    # uri = f"http://137.184.42.183:5000/table/v1/foot/{coords}?annotations=duration,distance"
    uri = f"http://51.222.183.158:5000/table/v1/foot/{coords}?annotations=duration,distance"
    # print(uri)
    return uri


def get_url_raw_trip(coords):
    # uri = f"http://137.184.42.183:5000/table/v1/foot/{coords}?annotations=duration,distance"
    uri = f"http://51.222.183.158:5000/trip/v1/foot/{coords}?annotations=duration,distance"
    # print(uri)
    return uri


def get_response(url):
    response = requests.get(url)

    return response.json()


def osrm_raw_trip(coords):
    response = get_response(get_url_raw_trip(coords=coords))
    waypoints = []

    for item in response['waypoints']:
        waypoints.append(item['waypoint_index'])

    return waypoints


def osrm_raw_table(coords):
    # print(coords)
    response = get_response(get_url_raw_table(coords=coords))
    print(response)
    # print(response)
    return response['distances']
