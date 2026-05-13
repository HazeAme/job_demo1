<template>
  <div class="weather-page">
    <div class="page-header">
      <router-link to="/" class="back-btn">← 返回</router-link>
      <h1>天气预报</h1>
    </div>

    <!-- 城市选择 -->
    <div class="city-selector">
      <div class="current-city" @click="showCityPicker = true">
        <span class="location-icon">📍</span>
        <span class="city-name">{{ currentCity.name }}</span>
        <span class="arrow">▼</span>
      </div>
      <div class="current-time">
        <div class="time">{{ currentTime.time }}</div>
        <div class="date">{{ currentTime.date }} {{ currentTime.week }}</div>
      </div>
    </div>

    <!-- 当前天气 -->
    <div class="current-weather" v-if="currentWeather">
      <div class="weather-main">
        <div class="weather-icon">{{ getWeatherIcon(currentWeather.weather) }}</div>
        <div class="temperature">{{ currentWeather.temperature }}°</div>
        <div class="weather-desc">{{ currentWeather.weather }}</div>
      </div>
      <div class="weather-details">
        <div class="detail-item">
          <span class="label">湿度</span>
          <span class="value">{{ currentWeather.humidity }}%</span>
        </div>
        <div class="detail-item">
          <span class="label">风向</span>
          <span class="value">{{ currentWeather.windDirection }}</span>
        </div>
        <div class="detail-item">
          <span class="label">风力</span>
          <span class="value">{{ currentWeather.windPower }}</span>
        </div>
        <div class="detail-item">
          <span class="label">时区</span>
          <span class="value">{{ currentCity.timezone }}</span>
        </div>
      </div>
    </div>

    <!-- 7天预报 -->
    <div class="forecast-section">
      <h2>近7天预报</h2>
      <div class="forecast-list" v-if="forecast.length > 0">
        <div v-for="(day, index) in forecast" :key="index" class="forecast-item">
          <div class="day-info">
            <span class="day-name">{{ index === 0 ? '今天' : index === 1 ? '明天' : day.week }}</span>
            <span class="day-date">{{ day.date }}</span>
          </div>
          <div class="day-weather">
            <span class="weather-icon-small">{{ getWeatherIcon(day.weather) }}</span>
            <span class="weather-text">{{ day.weather }}</span>
          </div>
          <div class="day-temp">
            <span class="high">{{ day.high }}°</span>
            <span class="low">{{ day.low }}°</span>
          </div>
        </div>
      </div>
      <div v-else class="loading">加载中...</div>
    </div>

    <!-- 城市选择弹窗 -->
    <div class="city-picker" v-if="showCityPicker" @click="showCityPicker = false">
      <div class="picker-content" @click.stop>
        <div class="picker-header">
          <h3>选择城市</h3>
          <button class="close-btn" @click="showCityPicker = false">×</button>
        </div>
        <div class="hot-cities">
          <h4>热门城市</h4>
          <div class="city-grid">
            <span
              v-for="city in hotCities"
              :key="city.code"
              :class="['city-tag', { active: currentCity.code === city.code }]"
              @click="selectCity(city)"
            >
              {{ city.name }}
            </span>
          </div>
        </div>
        <div class="all-cities">
          <h4>所有城市</h4>
          <div class="city-list">
            <div
              v-for="city in allCities"
              :key="city.code"
              :class="['city-item', { active: currentCity.code === city.code }]"
              @click="selectCity(city)"
            >
              {{ city.name }}
              <span class="timezone">{{ city.timezone }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

// 热门城市
const hotCities = [
  { name: '北京', code: '110000', timezone: 'UTC+8' },
  { name: '上海', code: '310000', timezone: 'UTC+8' },
  { name: '广州', code: '440100', timezone: 'UTC+8' },
  { name: '深圳', code: '440300', timezone: 'UTC+8' },
  { name: '杭州', code: '330100', timezone: 'UTC+8' },
  { name: '成都', code: '510100', timezone: 'UTC+8' },
  { name: '武汉', code: '420100', timezone: 'UTC+8' },
  { name: '西安', code: '610100', timezone: 'UTC+8' }
]

// 更多城市
const allCities = [
  ...hotCities,
  { name: '东京', code: 'tokyo', timezone: 'UTC+9' },
  { name: '纽约', code: 'nyc', timezone: 'UTC-5' },
  { name: '伦敦', code: 'london', timezone: 'UTC+0' },
  { name: '巴黎', code: 'paris', timezone: 'UTC+1' },
  { name: '悉尼', code: 'sydney', timezone: 'UTC+10' },
  { name: '新加坡', code: 'singapore', timezone: 'UTC+8' },
  { name: '迪拜', code: 'dubai', timezone: 'UTC+4' },
  { name: '洛杉矶', code: 'la', timezone: 'UTC-8' }
]

const currentCity = ref(hotCities[0])
const currentWeather = ref(null)
const forecast = ref([])
const showCityPicker = ref(false)
const currentTime = ref({ time: '', date: '', week: '' })

let timeInterval = null

// 天气图标映射
const getWeatherIcon = (weather) => {
  const map = {
    '晴': '☀️',
    '多云': '⛅',
    '阴': '☁️',
    '小雨': '🌦️',
    '中雨': '🌧️',
    '大雨': '⛈️',
    '雷阵雨': '⛈️',
    '雪': '❄️',
    '雾': '🌫️',
    '霾': '😷'
  }
  return map[weather] || '🌤️'
}

// 更新时间
const updateTime = () => {
  const now = new Date()
  const timezone = currentCity.value.timezone
  const offset = parseInt(timezone.replace('UTC', ''))
  const utc = now.getTime() + (now.getTimezoneOffset() * 60000)
  const cityTime = new Date(utc + (3600000 * offset))

  const weeks = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

  currentTime.value = {
    time: cityTime.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
    date: `${cityTime.getMonth() + 1}月${cityTime.getDate()}日`,
    week: weeks[cityTime.getDay()]
  }
}

// 模拟天气数据（实际项目中应调用天气API）
const fetchWeather = () => {
  // 模拟当前天气
  const weathers = ['晴', '多云', '阴', '小雨', '多云']
  const currentTemp = Math.floor(Math.random() * 15) + 15

  currentWeather.value = {
    weather: weathers[Math.floor(Math.random() * weathers.length)],
    temperature: currentTemp,
    humidity: Math.floor(Math.random() * 40) + 40,
    windDirection: ['东北风', '东南风', '西北风', '西南风'][Math.floor(Math.random() * 4)],
    windPower: ['1级', '2级', '3级', '4级'][Math.floor(Math.random() * 4)]
  }

  // 模拟7天预报
  const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  const today = new Date()
  forecast.value = []

  for (let i = 0; i < 7; i++) {
    const date = new Date(today)
    date.setDate(today.getDate() + i)

    const high = currentTemp + Math.floor(Math.random() * 6) - 2
    const low = high - Math.floor(Math.random() * 8) - 5

    forecast.value.push({
      date: `${date.getMonth() + 1}/${date.getDate()}`,
      week: weekDays[date.getDay()],
      weather: weathers[Math.floor(Math.random() * weathers.length)],
      high: high,
      low: low
    })
  }
}

// 选择城市
const selectCity = (city) => {
  currentCity.value = city
  showCityPicker.value = false
  fetchWeather()
  updateTime()
}

onMounted(() => {
  fetchWeather()
  updateTime()
  timeInterval = setInterval(updateTime, 1000)
})

onUnmounted(() => {
  if (timeInterval) {
    clearInterval(timeInterval)
  }
})
</script>

<style scoped>
.weather-page {
  max-width: 800px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
}

.back-btn {
  color: #666;
  text-decoration: none;
  font-size: 14px;
}

.page-header h1 {
  font-size: 24px;
  color: #333;
}

.city-selector {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  padding: 24px;
  color: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.current-city {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.location-icon {
  font-size: 20px;
}

.city-name {
  font-size: 28px;
  font-weight: bold;
}

.arrow {
  font-size: 12px;
  opacity: 0.8;
}

.current-time {
  text-align: right;
}

.time {
  font-size: 32px;
  font-weight: bold;
}

.date {
  font-size: 14px;
  opacity: 0.9;
  margin-top: 4px;
}

.current-weather {
  background: white;
  border-radius: 16px;
  padding: 32px;
  margin-bottom: 20px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.08);
  text-align: center;
}

.weather-main {
  margin-bottom: 24px;
}

.weather-icon {
  font-size: 80px;
  margin-bottom: 8px;
}

.temperature {
  font-size: 72px;
  font-weight: 300;
  line-height: 1;
  margin-bottom: 8px;
}

.weather-desc {
  font-size: 18px;
  color: #666;
}

.weather-details {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  padding-top: 24px;
  border-top: 1px solid #eee;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-item .label {
  font-size: 12px;
  color: #999;
}

.detail-item .value {
  font-size: 16px;
  color: #333;
  font-weight: 500;
}

.forecast-section {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.08);
}

.forecast-section h2 {
  font-size: 18px;
  margin-bottom: 20px;
  color: #333;
}

.forecast-list {
  display: flex;
  flex-direction: column;
}

.forecast-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 0;
  border-bottom: 1px solid #f0f0f0;
}

.forecast-item:last-child {
  border-bottom: none;
}

.day-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 80px;
}

.day-name {
  font-size: 14px;
  color: #333;
  font-weight: 500;
}

.day-date {
  font-size: 12px;
  color: #999;
}

.day-weather {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  justify-content: center;
}

.weather-icon-small {
  font-size: 24px;
}

.weather-text {
  font-size: 14px;
  color: #666;
}

.day-temp {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 80px;
  justify-content: flex-end;
}

.day-temp .high {
  font-size: 16px;
  color: #333;
  font-weight: 500;
}

.day-temp .low {
  font-size: 16px;
  color: #999;
}

.loading {
  text-align: center;
  color: #999;
  padding: 40px;
}

/* 城市选择弹窗 */
.city-picker {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  z-index: 1000;
}

.picker-content {
  background: white;
  width: 100%;
  max-width: 600px;
  max-height: 70vh;
  border-radius: 20px 20px 0 0;
  overflow: hidden;
  animation: slideUp 0.3s ease;
}

@keyframes slideUp {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}

.picker-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #eee;
}

.picker-header h3 {
  font-size: 18px;
  color: #333;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  color: #999;
  cursor: pointer;
}

.hot-cities, .all-cities {
  padding: 20px 24px;
}

.hot-cities h4, .all-cities h4 {
  font-size: 14px;
  color: #999;
  margin-bottom: 16px;
}

.city-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.city-tag {
  padding: 10px;
  background: #f5f5f5;
  border-radius: 8px;
  text-align: center;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.city-tag:hover, .city-tag.active {
  background: #667eea;
  color: white;
}

.city-list {
  display: flex;
  flex-direction: column;
  max-height: 200px;
  overflow-y: auto;
}

.city-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 0;
  border-bottom: 1px solid #f5f5f5;
  cursor: pointer;
  font-size: 15px;
}

.city-item .timezone {
  font-size: 12px;
  color: #999;
}

.city-item.active {
  color: #667eea;
  font-weight: 500;
}

@media (max-width: 600px) {
  .weather-details {
    grid-template-columns: repeat(2, 1fr);
  }

  .city-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}
</style>
