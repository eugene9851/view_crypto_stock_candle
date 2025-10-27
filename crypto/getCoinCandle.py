import requests
import json

url = "https://api.upbit.com/v1/candles/days"

headers = {"accept": "application/json"}

params = {
    "market": "KRW-BTC",
    "count": 100,
    "to": "2025-03-24 00:00:00",
}

response = requests.get(url, headers=headers, params=params)

to_for_filename = params["to"][:10]
filename = f"{params['market']}_{to_for_filename}_{params['count']}.json"

with open(filename, "w", encoding="utf-8") as f:
    json.dump(response.json(), f, indent=4)

print(f"데이터가 {filename} 파일로 저장되었습니다.")
