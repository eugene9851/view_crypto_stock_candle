import requests
import json
from datetime import datetime

headers = {
    "accept": "application/json, text/plain, */*",
    "accept-language": "ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7",
    "origin": "https://m.stock.naver.com",
    "priority": "u=1, i",
    "referer": "https://m.stock.naver.com/domestic/stock/005930/total",
    "sec-ch-ua": '"Google Chrome";v="141", "Not?A_Brand";v="8", "Chromium";v="141"',
    "sec-ch-ua-mobile": "?0",
    "sec-ch-ua-platform": '"macOS"',
    "sec-fetch-dest": "empty",
    "sec-fetch-mode": "cors",
    "sec-fetch-site": "same-site",
    "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36",
}

params = {
    "periodType": "dayCandle",
}

response = requests.get(
    "https://api.stock.naver.com/chart/domestic/item/005930",
    params=params,
    headers=headers,
)

data = response.json()

timestamp = datetime.now().strftime("%Y-%m-%d_%H-%M-%S")
filename = f"005930_{timestamp}.json"

with open(filename, "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print(f"데이터가 '{filename}' 파일로 저장되었습니다.")
print(f"저장된 데이터: {len(data)} 항목" if isinstance(data, list) else "저장 완료")
