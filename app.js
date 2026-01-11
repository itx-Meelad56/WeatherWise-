let cityInput = document.querySelector('.city-input');
let searchBtn = document.querySelector('.search-btn');
let notFound = document.querySelector('.not-found');
let searchCity = document.querySelector('.search-city');
let weatherInfo = document.querySelector('.weather-info');

let countryTxt = document.querySelector('.country-txt');
let tempTxt = document.querySelector('.temp-txt');
let conditionTxt = document.querySelector('.condition-txt');
let humidityValueTxt = document.querySelector('.humidity-value-txt');
let windValueTxt = document.querySelector('.wind-value-txt');
let weatherSummaryImg = document.querySelector('.weather-summary-img');
let currentDateTxt = document.querySelector('.current-date-txt');

let apiKey = 'f493ecacd5dcb81af1aefbdf3e065054';



searchBtn.addEventListener('click', () => {
    if (cityInput.value.trim() !== '') {
        updateWeatherInfo(cityInput.value.trim());
        cityInput.value = '';
        cityInput.blur();
    }
});

cityInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && cityInput.value.trim() !== '') {
        updateWeatherInfo(cityInput.value.trim());
        cityInput.value = '';
        cityInput.blur();
    }
});



async function getFetchData(endPoint, city) {
    let apiUrl = `https://api.openweathermap.org/data/2.5/${endPoint}?q=${city}&units=metric&appid=${apiKey}`;
    let response = await fetch(apiUrl);
    return response.json();
}



function getWeatherIcon(id) {
    if (id <= 232) return 'thunderstorm.svg';
    if (id <= 321) return 'drizzle.svg';
    if (id <= 532) return 'rain.svg';
    if (id <= 622) return 'snow.svg';
    if (id <= 781) return 'atmosphere.svg';
    if (id === 800) return 'clear.svg';
    return 'clouds.svg';
}

function getCurrentDate() {
    let date = new Date();
    return date.toLocaleDateString('en-GB', {
        weekday: 'short',
        day: '2-digit',
        month: 'short'
    });
}



async function updateWeatherInfo(city) {
    try {
        let weatherData = await getFetchData('weather', city);

        if (weatherData.cod != 200) {
            showDisplaySection(notFound);
            return;
        }

        let {
            name: cityName,
            sys: { country },
            main: { temp, humidity },
            weather: [{ id, main: condition }],
            wind: { speed }
        } = weatherData;

        countryTxt.textContent = `${cityName}, ${country}`;
        tempTxt.textContent = Math.round(temp) + '°C';
        conditionTxt.textContent = condition;
        humidityValueTxt.textContent = humidity + ' M/s';
        windValueTxt.textContent = speed + '%';
        currentDateTxt.textContent = getCurrentDate();
        weatherSummaryImg.src = `assets/weather/${getWeatherIcon(id)}`;

        await updateForecastInfo(city);
        showDisplaySection(weatherInfo);

    } catch (error) {
        showDisplaySection(notFound);
    }
}


async function updateForecastInfo(city) {
    let forecastData = await getFetchData('forecast', city);

    let forecastItems = document.querySelectorAll('.forecast-item');
    let timeTaken = '12:00:00';
    let todayDate = new Date().toISOString().split('T')[0];

    let index = 0;

    forecastData.list.forEach(item => {
        if (
            item.dt_txt.includes(timeTaken) &&
            !item.dt_txt.includes(todayDate) &&
            forecastItems[index]
        ) {
            let date = new Date(item.dt_txt).toLocaleDateString('en-GB', {
                day: '2-digit',
                month: 'short'
            });

            forecastItems[index].querySelector('h5').textContent = date;
            forecastItems[index].querySelector('.forecast-item-img').src =
                `assets/weather/${getWeatherIcon(item.weather[0].id)}`;
            forecastItems[index].querySelector('.forecast-item-temp').textContent =
                Math.round(item.main.temp) + '°C';

            index++;
        }
    });
}



function showDisplaySection(section) {
    [weatherInfo, searchCity, notFound].forEach(sec => sec.style.display = 'none');
    section.style.display = 'block';
}
