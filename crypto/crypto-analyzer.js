let candleData = [];
let charts = {
    price: null,
    volume: null,
    change: null
};

document.addEventListener('DOMContentLoaded', () => {
    initializePage();
    setupEventListeners();
});

function initializePage() {
    const today = new Date();
    document.getElementById('baseDate').valueAsDate = today;
}

function setupEventListeners() {
    document.getElementById('searchBtn').addEventListener('click', handleSearch);
    
    document.getElementById('tableRows').addEventListener('change', (e) => {
        updateTable(e.target.value);
    });
    
    document.querySelectorAll('.form-control').forEach(input => {
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                handleSearch();
            }
        });
    });
}

async function handleSearch() {
    const market = document.getElementById('market').value;
    const baseDate = document.getElementById('baseDate').value;
    const period = parseInt(document.getElementById('period').value);

    if (!baseDate) {
        showError('기준일을 선택해주세요.');
        return;
    }

    showLoading();
    hideError();
    hideResults();

    try {
        const data = await fetchCandleData(market, baseDate, period);
        candleData = data;
        
        displayResults();
        updateStatistics();
        updateAnalysis();
        createCharts();
        updateTable('20');
        
        showResults();
    } catch (error) {
        console.error('데이터 조회 실패:', error);
        showError('데이터를 불러오는데 실패했습니다. 잠시 후 다시 시도해주세요.');
    } finally {
        hideLoading();
    }
}

async function fetchCandleData(market, baseDate, count) {
    const date = new Date(baseDate);
    date.setHours(9, 0, 0, 0);
    const baseDateStr = date.toISOString().split('.')[0];
    
    const url = `https://api.upbit.com/v1/candles/days?market=${market}&count=${count}&to=${baseDateStr}`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
        throw new Error(`API 요청 실패: ${response.status}`);
    }
    
    const data = await response.json();
    
    return data.reverse();
}

function updateStatistics() {
    if (candleData.length === 0) return;

    const currentData = candleData[candleData.length - 1];
    const oldestData = candleData[0];
    
    const currentPrice = currentData.trade_price;
    const previousPrice = candleData.length > 1 ? candleData[candleData.length - 2].trade_price : currentData.prev_closing_price;
    const priceChange = currentPrice - previousPrice;
    const priceChangeRate = (priceChange / previousPrice) * 100;
    
    const volume24h = currentData.candle_acc_trade_volume;
    const periodHigh = Math.max(...candleData.map(d => d.high_price));
    const periodLow = Math.min(...candleData.map(d => d.low_price));
    
    const periodChange = ((currentPrice - oldestData.trade_price) / oldestData.trade_price) * 100;
    const avgVolume = candleData.reduce((sum, d) => sum + d.candle_acc_trade_volume, 0) / candleData.length;
    
    const avgPrice = candleData.reduce((sum, d) => sum + d.trade_price, 0) / candleData.length;
    
    const variance = candleData.reduce((sum, d) => sum + Math.pow(d.trade_price - avgPrice, 2), 0) / candleData.length;
    const volatility = Math.sqrt(variance);
    const volatilityPercent = (volatility / avgPrice) * 100;

    document.getElementById('currentPrice').textContent = formatPrice(currentPrice);
    
    const changeElement = document.getElementById('priceChange');
    const changeSymbol = priceChange >= 0 ? '▲' : '▼';
    changeElement.textContent = `${changeSymbol} ${formatPrice(Math.abs(priceChange))} (${priceChangeRate.toFixed(2)}%)`;
    changeElement.className = 'stat-change ' + (priceChange >= 0 ? 'price-up' : 'price-down');
    
    document.getElementById('volume24h').textContent = volume24h.toFixed(4) + ' BTC';
    document.getElementById('periodHigh').textContent = formatPrice(periodHigh);
    document.getElementById('periodLow').textContent = formatPrice(periodLow);
    
    const periodChangeElement = document.getElementById('periodChange');
    periodChangeElement.textContent = periodChange.toFixed(2) + '%';
    periodChangeElement.className = 'stat-value ' + (periodChange >= 0 ? 'price-up' : 'price-down');
    
    document.getElementById('avgVolume').textContent = avgVolume.toFixed(4) + ' BTC';
    document.getElementById('volatility').textContent = volatilityPercent.toFixed(2) + '%';
    document.getElementById('avgPrice').textContent = formatPrice(avgPrice);
}

function updateAnalysis() {
    if (candleData.length === 0) return;

    const currentData = candleData[candleData.length - 1];
    const oldestData = candleData[0];
    const currentPrice = currentData.trade_price;
    
    // 가격 분석
    const periodHigh = Math.max(...candleData.map(d => d.high_price));
    const periodLow = Math.min(...candleData.map(d => d.low_price));
    const priceRange = periodHigh - periodLow;
    const currentPosition = ((currentPrice - periodLow) / priceRange) * 100;
    
    const priceAnalysisHtml = `
        <div class="analysis-item">현재가는 기간 내 최고가 대비 ${((periodHigh - currentPrice) / periodHigh * 100).toFixed(2)}% 하락한 위치입니다.</div>
        <div class="analysis-item">현재가는 기간 내 최저가 대비 ${((currentPrice - periodLow) / periodLow * 100).toFixed(2)}% 상승한 위치입니다.</div>
        <div class="analysis-item">가격 범위 내 ${currentPosition.toFixed(1)}% 위치에 있습니다.</div>
    `;
    document.getElementById('priceAnalysis').innerHTML = priceAnalysisHtml;
    
    const recentData = candleData.slice(-7); // 최근 7일
    const upDays = recentData.filter(d => d.change_rate > 0).length;
    const downDays = recentData.length - upDays;
    
    const avgChange = candleData.reduce((sum, d) => sum + d.change_rate, 0) / candleData.length;
    const recentAvgChange = recentData.reduce((sum, d) => sum + d.change_rate, 0) / recentData.length;
    
    let trendText = '중립';
    if (recentAvgChange > 0.02) trendText = '강한 상승';
    else if (recentAvgChange > 0) trendText = '약한 상승';
    else if (recentAvgChange > -0.02) trendText = '약한 하락';
    else trendText = '강한 하락';
    
    const trendAnalysisHtml = `
        <div class="analysis-item">최근 7일간 ${upDays}일 상승, ${downDays}일 하락했습니다.</div>
        <div class="analysis-item">평균 일일 변동률: ${(avgChange * 100).toFixed(2)}%</div>
        <div class="analysis-item">최근 추세: <strong>${trendText}</strong></div>
    `;
    document.getElementById('trendAnalysis').innerHTML = trendAnalysisHtml;
    
    // 주요 포인트
    const avgPrice = candleData.reduce((sum, d) => sum + d.trade_price, 0) / candleData.length;
    const avgVolume = candleData.reduce((sum, d) => sum + d.candle_acc_trade_volume, 0) / candleData.length;
    const recentVolume = recentData.reduce((sum, d) => sum + d.candle_acc_trade_volume, 0) / recentData.length;
    const volumeTrend = ((recentVolume - avgVolume) / avgVolume * 100).toFixed(2);
    
    const maxChangeDay = candleData.reduce((max, d) => Math.abs(d.change_rate) > Math.abs(max.change_rate) ? d : max);
    
    const keyPointsHtml = `
        <div class="analysis-item">평균 가격: ${formatPrice(avgPrice)}</div>
        <div class="analysis-item">최근 7일 거래량이 평균 대비 ${volumeTrend}% ${parseFloat(volumeTrend) > 0 ? '증가' : '감소'}했습니다.</div>
        <div class="analysis-item">최대 변동일: ${formatDate(maxChangeDay.candle_date_time_kst)} (${(maxChangeDay.change_rate * 100).toFixed(2)}%)</div>
        <div class="analysis-item">기간 내 총 거래량: ${candleData.reduce((sum, d) => sum + d.candle_acc_trade_volume, 0).toFixed(2)} BTC</div>
    `;
    document.getElementById('keyPoints').innerHTML = keyPointsHtml;
}

function createCharts() {
    destroyExistingCharts();
    
    createPriceChart();
    createVolumeChart();
    createChangeChart();
}

function destroyExistingCharts() {
    Object.keys(charts).forEach(key => {
        if (charts[key]) {
            charts[key].destroy();
            charts[key] = null;
        }
    });
}

function createPriceChart() {
    const ctx = document.getElementById('priceChart').getContext('2d');
    const labels = candleData.map(d => formatDate(d.candle_date_time_kst));
    
    charts.price = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: '고가',
                    data: candleData.map(d => d.high_price),
                    borderColor: 'rgba(16, 185, 129, 0.8)',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    borderWidth: 2,
                    pointRadius: 2,
                    pointHoverRadius: 5,
                    fill: false
                },
                {
                    label: '종가',
                    data: candleData.map(d => d.trade_price),
                    borderColor: 'rgba(102, 126, 234, 1)',
                    backgroundColor: 'rgba(102, 126, 234, 0.2)',
                    borderWidth: 3,
                    pointRadius: 0,
                    pointHoverRadius: 6,
                    fill: true,
                    tension: 0.1
                },
                {
                    label: '저가',
                    data: candleData.map(d => d.low_price),
                    borderColor: 'rgba(239, 68, 68, 0.8)',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    borderWidth: 2,
                    pointRadius: 2,
                    pointHoverRadius: 5,
                    fill: false
                },
                {
                    label: '시가',
                    data: candleData.map(d => d.opening_price),
                    borderColor: 'rgba(156, 163, 175, 0.6)',
                    backgroundColor: 'rgba(156, 163, 175, 0.1)',
                    borderWidth: 1,
                    pointRadius: 0,
                    fill: false,
                    borderDash: [5, 5]
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false,
            },
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: {
                        usePointStyle: true,
                        padding: 15,
                        font: {
                            size: 12,
                            weight: 600
                        }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12,
                    titleFont: {
                        size: 14,
                        weight: 'bold'
                    },
                    bodyFont: {
                        size: 13
                    },
                    callbacks: {
                        label: function(context) {
                            return context.dataset.label + ': ' + formatPrice(context.parsed.y);
                        }
                    }
                }
            },
            scales: {
                y: {
                    ticks: {
                        callback: function(value) {
                            return formatPriceShort(value);
                        },
                        font: {
                            size: 11
                        }
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                },
                x: {
                    ticks: {
                        maxRotation: 45,
                        minRotation: 45,
                        maxTicksLimit: 15,
                        font: {
                            size: 10
                        }
                    },
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

function createVolumeChart() {
    const ctx = document.getElementById('volumeChart').getContext('2d');
    const labels = candleData.map(d => formatDate(d.candle_date_time_kst));
    
    charts.volume = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: '거래량 (BTC)',
                data: candleData.map(d => d.candle_acc_trade_volume),
                backgroundColor: candleData.map(d => 
                    d.change_rate >= 0 ? 'rgba(16, 185, 129, 0.7)' : 'rgba(239, 68, 68, 0.7)'
                ),
                borderColor: candleData.map(d => 
                    d.change_rate >= 0 ? 'rgba(16, 185, 129, 1)' : 'rgba(239, 68, 68, 1)'
                ),
                borderWidth: 1,
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    labels: {
                        font: {
                            size: 12,
                            weight: 600
                        }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12,
                    callbacks: {
                        label: function(context) {
                            return '거래량: ' + context.parsed.y.toFixed(4) + ' BTC';
                        }
                    }
                }
            },
            scales: {
                y: {
                    ticks: {
                        callback: function(value) {
                            return value.toFixed(0);
                        }
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                },
                x: {
                    ticks: {
                        maxRotation: 45,
                        minRotation: 45,
                        maxTicksLimit: 15,
                        font: {
                            size: 10
                        }
                    },
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

function createChangeChart() {
    const ctx = document.getElementById('changeChart').getContext('2d');
    const labels = candleData.map(d => formatDate(d.candle_date_time_kst));
    
    charts.change = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: '변동률 (%)',
                data: candleData.map(d => d.change_rate * 100),
                backgroundColor: candleData.map(d => 
                    d.change_rate >= 0 ? 'rgba(16, 185, 129, 0.7)' : 'rgba(239, 68, 68, 0.7)'
                ),
                borderColor: candleData.map(d => 
                    d.change_rate >= 0 ? 'rgba(16, 185, 129, 1)' : 'rgba(239, 68, 68, 1)'
                ),
                borderWidth: 1,
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    labels: {
                        font: {
                            size: 12,
                            weight: 600
                        }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12,
                    callbacks: {
                        label: function(context) {
                            const value = context.parsed.y;
                            const symbol = value >= 0 ? '▲' : '▼';
                            return `${symbol} ${Math.abs(value).toFixed(2)}%`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    ticks: {
                        callback: function(value) {
                            return value.toFixed(1) + '%';
                        }
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                },
                x: {
                    ticks: {
                        maxRotation: 45,
                        minRotation: 45,
                        maxTicksLimit: 15,
                        font: {
                            size: 10
                        }
                    },
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

function updateTable(limit) {
    const tbody = document.getElementById('tableBody');
    tbody.innerHTML = '';
    
    let displayData = [...candleData].reverse();
    if (limit !== 'all') {
        displayData = displayData.slice(0, parseInt(limit));
    }
    
    displayData.forEach(item => {
        const row = document.createElement('tr');
        const changeClass = item.change_rate >= 0 ? 'price-up' : 'price-down';
        const changeSymbol = item.change_rate >= 0 ? '▲' : '▼';
        
        row.innerHTML = `
            <td><strong>${formatDate(item.candle_date_time_kst)}</strong></td>
            <td>${formatPrice(item.opening_price)}</td>
            <td class="price-up">${formatPrice(item.high_price)}</td>
            <td class="price-down">${formatPrice(item.low_price)}</td>
            <td><strong>${formatPrice(item.trade_price)}</strong></td>
            <td>${item.candle_acc_trade_volume.toFixed(4)}</td>
            <td>${formatPrice(item.candle_acc_trade_price)}</td>
            <td class="${changeClass}"><strong>${changeSymbol} ${(item.change_rate * 100).toFixed(2)}%</strong></td>
        `;
        tbody.appendChild(row);
    });
}

function formatPrice(price) {
    if (price >= 1000000) {
        return price.toLocaleString('ko-KR', { maximumFractionDigits: 0 }) + '원';
    } else if (price >= 1000) {
        return price.toLocaleString('ko-KR', { maximumFractionDigits: 0 }) + '원';
    } else {
        return price.toLocaleString('ko-KR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '원';
    }
}

function formatPriceShort(price) {
    if (price >= 1000000) {
        return (price / 1000000).toFixed(1) + 'M';
    } else if (price >= 1000) {
        return (price / 1000).toFixed(1) + 'K';
    } else {
        return price.toFixed(0);
    }
}

function formatDate(dateString) {
    const date = new Date(dateString);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${month}-${day}`;
}

function showLoading() {
    document.getElementById('loading').classList.remove('hidden');
}

function hideLoading() {
    document.getElementById('loading').classList.add('hidden');
}

function showError(message) {
    const errorElement = document.getElementById('errorMessage');
    errorElement.textContent = '⚠️ ' + message;
    errorElement.classList.remove('hidden');
}

function hideError() {
    document.getElementById('errorMessage').classList.add('hidden');
}

function showResults() {
    document.getElementById('results').classList.remove('hidden');
}

function hideResults() {
    document.getElementById('results').classList.add('hidden');
}

function displayResults() {
    setTimeout(() => {
        document.getElementById('results').style.opacity = '0';
        document.getElementById('results').classList.remove('hidden');
        
        setTimeout(() => {
            document.getElementById('results').style.transition = 'opacity 0.5s ease-in';
            document.getElementById('results').style.opacity = '1';
        }, 50);
    }, 100);
}

