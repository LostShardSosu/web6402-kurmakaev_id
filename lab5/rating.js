const API_URL = 'http://localhost:3000/ratings';
const UPDATE_INTERVAL_MS = 5 * 60 * 1000; 

const tableBody = document.getElementById('ratingTableBody');
const statusElement = document.getElementById('ratingStatus');

async function loadRatings() {
    try {
        const response = await fetch(API_URL);


        if (!response.ok) {
            throw new Error(`HTTP ошибка! Статус: ${response.status}`);
        }

        const data = await response.json();
        const ratings = Array.isArray(data) ? data : (data.items || Object.values(data));

        tableBody.innerHTML = '';

        ratings.forEach(item => {
            const row = document.createElement('tr');

            const themeCell = document.createElement('td');
            themeCell.className = 'align-left';
            themeCell.textContent = item.theme;

            const scoreCell = document.createElement('td');
            scoreCell.className = 'align-center';
            scoreCell.textContent = item.score;

            const countCell = document.createElement('td');
            countCell.className = 'align-right';
            countCell.textContent = item.count;

            row.append(themeCell, scoreCell, countCell);
            tableBody.appendChild(row);
        });

        const now = new Date().toLocaleTimeString('ru-RU');
        statusElement.textContent = `Данные обновлены в ${now} (автообновление каждые 5 минут)`;
        statusElement.className = 'status-message status-message--success';
    } catch (error) {
        console.error('Ошибка при загрузке рейтинга:', error);
        statusElement.textContent = 'Ошибка загрузки данных с сервера. Повторим попытку автоматически.';
        statusElement.className = 'status-message status-message--error';
    }
}


loadRatings();


setInterval(loadRatings, UPDATE_INTERVAL_MS);