<template>
  <div class="travel-page">
    <div class="page-header">
      <router-link to="/" class="back-btn">← 返回</router-link>
      <h1>旅游打卡</h1>
    </div>

    <!-- 打卡表单 -->
    <div class="checkin-form">
      <h2>记录美好时刻</h2>

      <!-- 定位 -->
      <div class="form-group">
        <label>当前位置</label>
        <div class="location-box">
          <span v-if="location.loading">定位中...</span>
          <span v-else-if="location.error" class="error">{{ location.error }}</span>
          <span v-else-if="location.address">{{ location.address }}</span>
          <span v-else class="placeholder">点击获取位置</span>
          <button @click="getLocation" :disabled="location.loading">
            {{ location.loading ? '定位中' : '重新定位' }}
          </button>
        </div>
      </div>

      <!-- 图片上传 -->
      <div class="form-group">
        <label>上传照片</label>
        <div class="upload-box">
          <input
            type="file"
            accept="image/*"
            multiple
            @change="handleImageUpload"
            ref="fileInput"
            style="display: none"
          />
          <div class="image-preview" v-if="images.length > 0">
            <div v-for="(img, index) in images" :key="index" class="preview-item">
              <img :src="img" alt="preview" />
              <button class="remove-btn" @click="removeImage(index)">×</button>
            </div>
          </div>
          <button class="upload-btn" @click="$refs.fileInput.click()">
            <span>+</span>
            <p>点击上传图片</p>
          </button>
        </div>
      </div>

      <!-- 心情 -->
      <div class="form-group">
        <label>心情</label>
        <div class="mood-selector">
          <span
            v-for="m in moods"
            :key="m"
            :class="['mood-item', { active: mood === m }]"
            @click="mood = m"
          >
            {{ m }}
          </span>
        </div>
      </div>

      <!-- 内容 -->
      <div class="form-group">
        <label>记录内容</label>
        <textarea
          v-model="content"
          placeholder="写下此刻的感受..."
          rows="4"
        ></textarea>
      </div>

      <button class="submit-btn" @click="submitCheckIn" :disabled="!canSubmit">
        打卡
      </button>
    </div>

    <!-- 历史记录 -->
    <div class="history-section">
      <h2>我的打卡记录</h2>
      <div v-if="history.length === 0" class="empty">
        还没有打卡记录，快去记录第一个美好时刻吧！
      </div>
      <div v-else class="history-list">
        <div v-for="(item, index) in history" :key="index" class="history-item">
          <div class="history-header">
            <span class="time">{{ formatTime(item.timestamp) }}</span>
            <span class="mood">{{ item.mood }}</span>
          </div>
          <div class="location" v-if="item.location">📍 {{ item.location }}</div>
          <p class="content">{{ item.content }}</p>
          <div class="images" v-if="item.images.length > 0">
            <img v-for="(img, i) in item.images" :key="i" :src="img" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

const moods = ['😊 开心', '😍 喜欢', '😎 酷', '🤔 思考', '😴 疲惫', '🥳 兴奋']

const location = ref({
  loading: false,
  address: '',
  error: ''
})

const images = ref([])
const mood = ref('')
const content = ref('')
const history = ref([])

// 从 localStorage 加载历史记录
onMounted(() => {
  const saved = localStorage.getItem('travel-checkins')
  if (saved) {
    history.value = JSON.parse(saved)
  }
})

// 获取位置
const getLocation = () => {
  location.value.loading = true
  location.value.error = ''

  if (!navigator.geolocation) {
    location.value.error = '浏览器不支持定位'
    location.value.loading = false
    return
  }

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const { latitude, longitude } = position.coords
      try {
        // 使用高德地图逆地理编码API（免费版）
        const response = await fetch(
          `https://restapi.amap.com/v3/geocode/regeo?key=demo&location=${longitude},${latitude}`
        )
        const data = await response.json()
        if (data.status === '1' && data.regeocode) {
          location.value.address = data.regeocode.formatted_address
        } else {
          location.value.address = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`
        }
      } catch (e) {
        location.value.address = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`
      }
      location.value.loading = false
    },
    (error) => {
      location.value.error = '定位失败，请检查权限设置'
      location.value.loading = false
    }
  )
}

// 处理图片上传
const handleImageUpload = (e) => {
  const files = Array.from(e.target.files)
  files.forEach(file => {
    const reader = new FileReader()
    reader.onload = (e) => {
      images.value.push(e.target.result)
    }
    reader.readAsDataURL(file)
  })
}

// 删除图片
const removeImage = (index) => {
  images.value.splice(index, 1)
}

// 是否可以提交
const canSubmit = computed(() => {
  return content.value.trim() || images.value.length > 0
})

// 提交打卡
const submitCheckIn = () => {
  const checkIn = {
    timestamp: Date.now(),
    location: location.value.address,
    mood: mood.value,
    content: content.value,
    images: [...images.value]
  }

  history.value.unshift(checkIn)
  localStorage.setItem('travel-checkins', JSON.stringify(history.value))

  // 重置表单
  location.value.address = ''
  mood.value = ''
  content.value = ''
  images.value = []

  alert('打卡成功！')
}

// 格式化时间
const formatTime = (timestamp) => {
  const date = new Date(timestamp)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}
</script>

<style scoped>
.travel-page {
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

.checkin-form, .history-section {
  background: white;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
}

.checkin-form h2, .history-section h2 {
  font-size: 18px;
  margin-bottom: 20px;
  color: #333;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
}

.location-box {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 8px;
}

.location-box .placeholder {
  color: #999;
  flex: 1;
}

.location-box .error {
  color: #e74c3c;
  flex: 1;
}

.location-box button {
  padding: 6px 12px;
  background: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
}

.location-box button:disabled {
  background: #ccc;
}

.upload-box {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.image-preview {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.preview-item {
  position: relative;
  width: 100px;
  height: 100px;
}

.preview-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 8px;
}

.remove-btn {
  position: absolute;
  top: -8px;
  right: -8px;
  width: 24px;
  height: 24px;
  background: #e74c3c;
  color: white;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  font-size: 16px;
  line-height: 1;
}

.upload-btn {
  width: 100px;
  height: 100px;
  border: 2px dashed #ddd;
  border-radius: 8px;
  background: #f8f9fa;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #999;
}

.upload-btn span {
  font-size: 32px;
  line-height: 1;
}

.upload-btn p {
  font-size: 12px;
  margin-top: 4px;
}

.mood-selector {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.mood-item {
  padding: 8px 16px;
  background: #f8f9fa;
  border-radius: 20px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.mood-item.active {
  background: #007bff;
  color: white;
}

textarea {
  width: 100%;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 14px;
  resize: vertical;
  font-family: inherit;
}

.submit-btn {
  width: 100%;
  padding: 14px;
  background: #007bff;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  cursor: pointer;
  transition: background 0.2s;
}

.submit-btn:hover:not(:disabled) {
  background: #0056b3;
}

.submit-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.empty {
  text-align: center;
  color: #999;
  padding: 40px;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.history-item {
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
}

.history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.history-header .time {
  font-size: 12px;
  color: #999;
}

.history-header .mood {
  font-size: 14px;
}

.location {
  font-size: 12px;
  color: #666;
  margin-bottom: 8px;
}

.content {
  font-size: 14px;
  color: #333;
  line-height: 1.6;
  margin-bottom: 12px;
}

.images {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.images img {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 4px;
}
</style>
