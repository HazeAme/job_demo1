<template>
  <div class="home">
    <h1>面试演示项目</h1>
    <p class="subtitle">售前专员实习生 - 场景功能演示</p>

    <div class="card-list">
      <router-link to="/travel" class="card">
        <div class="card-icon">📍</div>
        <h2>场景一：旅游打卡</h2>
        <p>定位、上传图片、记录心情、查看历史</p>
      </router-link>

      <router-link to="/weather" class="card">
        <div class="card-icon">🌤️</div>
        <h2>场景二：天气预报</h2>
        <p>当前天气、7天预报、切换城市、时区时间</p>
      </router-link>
    </div>
  </div>
</template>

<style scoped>
.home {
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;
}

h1 {
  text-align: center;
  color: #333;
  margin-bottom: 10px;
}

.subtitle {
  text-align: center;
  color: #666;
  margin-bottom: 40px;
}

.card-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
}

.card {
  background: white;
  border-radius: 12px;
  padding: 30px;
  text-decoration: none;
  color: inherit;
  box-shadow: 0 2px 12px rgba(0,0,0,0.1);
  transition: transform 0.2s, box-shadow 0.2s;
}

.card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0,0,0,0.15);
}

.card-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.card h2 {
  color: #333;
  margin-bottom: 8px;
  font-size: 20px;
}

.card p {
  color: #666;
  font-size: 14px;
  line-height: 1.5;
}
</style>
