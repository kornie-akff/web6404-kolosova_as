const API_URL = 'http://localhost:8000/achievements';
const REFRESH_INTERVAL = 5 * 60 * 1000; // 5 минут

const tbody = document.getElementById('achievements-body');

function renderRow(item) {
  return `
    <tr>
      <td>${item.year}</td>
      <td>${item.eventLink ? `<a href="${item.eventLink}" target="_blank">${item.event}</a>` : item.event}</td>
      <td>${item.projectLink ? `<a href="${item.projectLink}" target="_blank">${item.project}</a>` : item.project}</td>
      <td><strong>${item.award}</strong></td>
    </tr>
  `;
}

async function loadAchievements() {
  try {
    tbody.innerHTML = '<tr><td colspan="4">Загрузка данных...</td></tr>';

    const response = await fetch(API_URL);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();
    const items = data.body || data;

    if (!Array.isArray(items) || items.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4">Данных пока нет.</td></tr>';
      return;
    }

    tbody.innerHTML = items.slice().reverse().map(renderRow).join('');

  } catch (error) {
    tbody.innerHTML = `<tr><td colspan="4">Ошибка загрузки данных: ${error.message}. Попробуйте позже.</td></tr>`;
    console.error('Ошибка загрузки достижений:', error);
  }
}

// первая загрузка
loadAchievements();

// периодическое обновление раз в 5 минут
setInterval(loadAchievements, REFRESH_INTERVAL);