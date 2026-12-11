let date = document.querySelector('#date');
let time = document.querySelector('#time');
let temp = document.querySelector('#temp');
let windowWidth = document.querySelector('#window');
let outCont = document.querySelector('#outsideCont');
let cat = document.querySelector('#cat');
let stars = document.querySelector('#stars');
let stopShaking = true;
let am = true;
let amInd = "a.m.";
let months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
let leaves = document.querySelectorAll('#leaf');
let wind = document.querySelectorAll('.shakingTree');
let weather;
let weatherImg = document.querySelector('#weather');
let weatherImg2 = document.querySelector('#weather2');
let clock = document.querySelector('#clock');
let sunlight = document.querySelector('#sunlight');
let overlay = document.querySelector('#overlay');
const FIFTEEN_MINUTES = 15 * 60 * 1000;
let christmasTree = document.querySelector('#christmas');
let lights = document.querySelector('#lights');
// get the weather in Lex
async function getWeather() {
    const weather = "https://api.open-meteo.com/v1/forecast?latitude=38.0498&longitude=-84.4586&daily=sunrise,sunset,moon_phase&current=temperature_2m,is_day,wind_speed_10m,precipitation,weather_code,snowfall,rain,showers&timezone=auto&forecast_days=1&wind_speed_unit=mph&temperature_unit=fahrenheit&precipitation_unit=inch";
    try {
        const response = await fetch(weather);
        if (!response.ok) {
            throw new Error('Response status: ${response.status}');
        }
        const data = await response.json();
        console.log(data);

        temp.textContent = data.current.temperature_2m + "°F";
        let timeDate = data.current.time.split("T")
        let tempDate = timeDate[0].split("-");
        date.textContent = months[tempDate[1] -1] + " " + tempDate[2];
        let tempHour = timeDate[1].split(":");
        let tempTime = tempHour[0];
        weatherCode(data.current.weather_code);
        if (data.current.is_day == 1) {
            am = true; 
        }
        else {
            am = false;
        }
       
        if (Number(tempHour[0]) > 12) {
            tempTime = (Number(tempHour[0]) - 12);
            amInd = "p.m.";
        }
        else if (Number(tempHour[0]) == 0) {
            tempTime = 12;
            amInd = "a.m.";
        }
        else {
            amInd = "a.m.";
        }
        
        if (am) {    
            stars.style.display = "none";
            if (outCont.classList[0] != "day") {
                outCont.classList.replace(outCont.classList[0], "day");
            }
            sunlight.style.display = "none";
        }
        else {
            cat.src = "public/cat/sleeping.gif";
            stars.style.display = "block";
            if (outCont.classList[0] != "night") {
                outCont.classList.replace(outCont.classList[0], "night");
            }
            sunlight.style.display = "none";
            overlay.style.display = "flex";
            overlay.style.mixBlendMode = "overlay";
            lights.style.display = "flex";
        }
        time.textContent = tempTime + ":" + tempHour[1] + " " + amInd;

        // sunrise sunset
        let sunrise = data.daily.sunrise[0].split("T")[1].split(":")[0];
        let sunset = data.daily.sunrise[0].split("T")[1].split(":")[0];
        if ((Number(sunrise) == tempHour[0]) && am) {
            if (outCont.classList[0] != "sunrise") {
                outCont.classList.replace(outCont.classList[0], "sunrise");
            }
            sunlight.style.display = "flex";
        }
        else if ((Number(sunset) == tempHour[0]) && !am) {
            if (outCont.classList[0] != "sunset") {
                outCont.classList.replace(outCont.classList[0], "sunset");
            }
            sunlight.style.display = "flex";
        }

        setWind(data.current.wind_speed_10m);
    } catch (e) {
        console.error(e.message);
    }
}

setTimeout(() => {
    if (am) {
        cat.src = "public/cat/sitting.gif";
    }
}, (1000))

//shake
const acl = new Accelerometer({ frequency: 60});
acl.addEventListener("reading", () => {
    const acceleration = Math.sqrt(acl.x * acl.x + acl.y * acl.y + acl.z * acl.z);
    // console.log(acceleration);
    if (acceleration > 15) {
        console.log('SHAKING');
        stopShaking = false;
        leaves.forEach(leaf => {
            if (leaf.classList[1] != "shaking") {
                leaf.classList.replace(leaf.classList[1], "shaking");
            }
        })
    }
    if (!stopShaking && acceleration < 10) {
        console.log("DONE SHAKING");
        stopShaking = true;
        leaves.forEach(leaf => {
            if (leaf.classList[1] != "active") {
                leaf.classList.replace(leaf.classList[1], "active");
            }
        })
    }
});

acl.start();

function setWind(speed) {
    if (speed <= 1) {
        wind.forEach(tree => {
            tree.style.animationDuration = '20s';
        })
    }
    else if (1 > speed && speed <= 11) {
        wind.forEach(tree => {
            tree.style.animationDuration = '10s';
        })
    }
    else if (11 < speed && speed <= 16) {
        wind.forEach(tree => {
            tree.style.animationDuration = '4s';
        })
    }
    else if (speed > 20) {
        wind.forEach(tree => {
            tree.style.animationDuration = '1s';
        })
    }
}

function weatherCode(code) {
    if (code == 0 || code == 1) {
        weather = "clear sky";
        overlay.style.display = "none";
    }
    else if (code == 2) {
        weather = "partly cloudy";
        weatherImg.src = "public/weather/clouds.png";
        weatherImg.style.mixBlendMode = "overlay";
        overlay.style.display = "none";
    }
    else if (code == 3) {
        weather = "overcast";
        overlay.style.opacity = "0.3";
        overlay.style.display = "flex";
    }
    else if ((code >= 51 && code <= 61) || code == 80) {
        weather = "drizzle";
        overlay.style.opacity = "0.3";
        overlay.style.display = "flex";
        weatherImg.src = "public/weather/rain.gif";
    }
    else if (code == 51 || code == 63 || code == 81) {
        weather = "heavy rain";
        overlay.style.opacity = "0.6";
        overlay.style.display = "flex";
        weatherImg.src = "public/weather/rain.gif";
        weatherImg2.src = "public/weather/rain.gif";
    }
    else if (code >= 71 && code < 78) {
        weather = "snow";
        weatherImg.src = "public/weather/snow.gif";
        weatherImg2.src = "public/weather/rain.gif";

    }
    else if (code >= 95) {
        weather = "thunderstorm";
        weatherImg.src = "public/weather/rain.gif";
        weatherImg2.src = "public/weather/rain.gif";
    }
    // console.log(weather);
}

clock.addEventListener('click', () => {
    leaves.forEach(leaf => {
        if (leaf.classList[1] != "dormant") {
            leaf.classList.replace(leaf.classList[1], "dormant");
        }
    })
})

const intervalWeather = setInterval(getWeather, FIFTEEN_MINUTES);
christmasTree.addEventListener('click', () => {
    if (lights.style.display == "flex") {
        lights.style.display = "none";
    }
    else {
        lights.style.display = "flex";
    }
})


// console.log(windowWidth.height);
// outCont.style.width = (windowWidth.width - 100) + "px";
// outCont.style.height = (windowWidth.height * 0.85) + "px";

// https://open-meteo.com/en/docs?forecast_days=1&bounding_box=52.27,13.16,52.77,13.66&hourly=&timezone=auto&current=temperature_2m,is_day,wind_speed_10m,precipitation,cloud_cover,snowfall,rain,showers&temperature_unit=fahrenheit&wind_speed_unit=mph&precipitation_unit=inch&latitude=38.0498&longitude=-84.4586&daily=sunrise,sunset,moon_phase
// https://api.open-meteo.com/v1/forecast?latitude=38.0498&longitude=-84.4586&daily=sunrise,sunset,moon_phase&current=temperature_2m,is_day,wind_speed_10m,precipitation,cloud_cover,snowfall,rain,showers&timezone=auto&forecast_days=1&wind_speed_unit=mph&temperature_unit=fahrenheit&precipitation_unit=inch