const API_KEY = '33a4edb2fe337fd387e632012d97d0de'

const searchBtn = document.getElementById('search')
const cityInput = document.getElementById('sityName')
const geoBtn = document.getElementById('geo')
const box = document.getElementById('genetal')
const forecastBox = document.getElementById('forecast')

window.addEventListener('keypress', e => e.key === 'Enter' && generateUrl())
searchBtn.addEventListener('click', generateUrl)
geoBtn.addEventListener('click', myPosition)

function generateUrl() {
  if (cityInput.value.trim().length === 0) {
    cityInput.style.borderColor = 'red'
  } else {
    const city = cityInput.value.trim()
    const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&lang=ua&appid=${API_KEY}`
    fetchWeather(url)
  }
}

function myPosition() {
  if ('geolocation' in navigator) {
    navigator.geolocation.getCurrentPosition(position => {
      const { latitude, longitude } = position.coords
      const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${latitude}&lon=${longitude}&units=metric&lang=ua&appid=${API_KEY}`
      fetchWeather(url)
    })
  } else {
    alert('Геолокація не підтримується вашим браузером.')
  }
}

async function fetchWeather(url) {
  try {
    box.innerHTML = `<p class="text-gray-700">⏳ Завантаження...</p>`
    box.classList.remove('hidden')

    const response = await fetch(url)
    if (!response.ok) throw new Error(`HTTP error ${response.status}`)
    const data = await response.json()

    showWeather(data)
  } catch (error) {
    box.innerHTML = `<p class="text-red-600 font-semibold">Помилка: ${error.message}</p>`
  }
}

function showWeather(data) {
  const current = data.list[0]
  const { temp, humidity, pressure, temp_min, temp_max } = current.main
  const { speed, deg } = current.wind
  const weather = current.weather[0]
  const date = new Date(current.dt_txt).toLocaleString('uk-UA', { dateStyle: 'medium', timeStyle: 'short' })

  box.innerHTML = `
    <h2 class="text-2xl font-bold mb-1">${data.city.name}, ${data.city.country}</h2>
    <p class="text-gray-600 mb-3">${date}</p>
    <img src="https://openweathermap.org/img/wn/${weather.icon}@2x.png" class="mx-auto">
    <p class="text-4xl font-bold mb-2">${temp.toFixed(1)}°C</p>
    <p class="capitalize mb-3">${weather.description}</p>
    <div class="grid grid-cols-2 gap-3 text-sm text-gray-700">
      <p>💧 Вологість: ${humidity}%</p>
      <p>💨 Вітер: ${speed} м/с</p>
      <p>📉 Мін. температура: ${temp_min.toFixed(1)}°C</p>
      <p>📈 Макс. температура: ${temp_max.toFixed(1)}°C</p>
      <p>🌡️ Тиск: ${pressure} гПа</p>
      <p>🧭 Напрямок: ${deg}°</p>
    </div>
  `

  renderForecast(data.list)
}

function renderForecast(list) {
  forecastBox.innerHTML = ''
  const daily = list.filter((_, i) => i % 8 === 0)
  daily.forEach(item => {
    const { temp } = item.main
    const weather = item.weather[0]
    const date = new Date(item.dt_txt).toLocaleDateString('uk-UA', { weekday: 'short', day: 'numeric', month: 'short' })
    const card = document.createElement('div')
    card.className = 'bg-white bg-opacity-80 rounded-xl shadow-md p-4 text-center hover:scale-105 transition'

    card.innerHTML = `
      <p class="font-semibold mb-1">${date}</p>
      <img src="https://openweathermap.org/img/wn/${weather.icon}.png" class="mx-auto">
      <p class="text-lg font-bold">${temp.toFixed(1)}°C</p>
      <p class="capitalize text-sm text-gray-600">${weather.description}</p>
    `
    forecastBox.appendChild(card)
  })
}
