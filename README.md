# 📈 Candle Chart Visualizer

주식 및 암호화폐 데이터를 수집하고 시각화하는 프로젝트입니다.

## 📁 프로젝트 구조

```
candle/
├── stock/              # 주식 관련 파일
│   ├── getStockCandle.py          # 네이버 증권 API에서 주식 데이터 수집
│   ├── stock-visualizer.html       # 주식 데이터 시각화 HTML
│   └── *.json                      # 수집된 주식 데이터
│
└── crypto/             # 암호화폐 관련 파일
    ├── getCoinCandle.py           # 암호화폐 데이터 수집
    ├── bitcoin-chart.html          # 비트코인 차트
    ├── crypto-analyzer.html        # 암호화폐 분석 도구
    ├── crypto-analyzer.js
    ├── crypto-analyzer.css
    └── *.json                      # 수집된 암호화폐 데이터
```

## 🚀 기능

### 📊 주식 데이터 (Stock)
- **데이터 수집**: 네이버 증권 API를 통한 일봉 데이터 수집
- **시각화**:
  - 캔들스틱 차트 (Canvas 직접 구현)
  - 가격 추이 차트 (종가, 고가, 저가)
  - 거래량 차트
  - 외국인 보유율 추이

### 💰 암호화폐 데이터 (Crypto)
- **데이터 수집**: 암호화폐 거래소 API를 통한 데이터 수집
- **시각화**:
  - 비트코인 캔들 차트
  - 암호화폐 분석 도구
  - 실시간 차트 업데이트

## 🛠️ 사용 방법

### 주식 데이터 수집 및 시각화

1. **데이터 수집**:
```bash
cd stock
python getStockCandle.py
```

2. **시각화**:
- `stock-visualizer.html` 파일을 브라우저에서 열기
- 생성된 JSON 파일을 업로드
- 기간 필터를 선택하여 데이터 분석

### 암호화폐 데이터 수집 및 시각화

1. **데이터 수집**:
```bash
cd crypto
python getCoinCandle.py
```

2. **시각화**:
- `bitcoin-chart.html` 또는 `crypto-analyzer.html` 파일을 브라우저에서 열기
- JSON 파일 업로드 또는 직접 데이터 입력

## 📦 필요한 패키지

Python 패키지:
```bash
pip install requests
```

JavaScript 라이브러리 (CDN 사용):
- Chart.js 4.4.1

## 🎨 주요 특징

- ✅ **외부 의존성 최소화**: Chart.js만 사용
- ✅ **반응형 디자인**: 모바일/태블릿/데스크톱 대응
- ✅ **실시간 데이터**: API를 통한 최신 데이터 수집
- ✅ **인터랙티브 차트**: 마우스 오버 시 상세 정보 표시
- ✅ **기간 필터**: 1개월, 3개월, 6개월, 전체 기간 선택
- ✅ **통계 정보**: 현재가, 최고가, 최저가, 평균 거래량 등

## 📝 라이선스

MIT License

## 👨‍💻 개발자

Eugene

## 🔗 참고 자료

- [Chart.js Documentation](https://www.chartjs.org/)
- [네이버 증권 API](https://finance.naver.com/)

---

⭐ 이 프로젝트가 도움이 되셨다면 Star를 눌러주세요!

