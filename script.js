const userTab = document.querySelector("[data-userWeather]");
const searchTab=document.querySelector("[data-searchWeather]");
const userContainer = document.querySelector(".weather-container");

const grantAccessContainer = document.querySelector(".grant-location-container");
const searchForm= document.querySelector("[data-searchForm]");
const loadingScreen=document.querySelector(".loading-container")
const userInfoContainer=document.querySelector(".user-info-container");

let oldTab=userTab;
const API_key="fc650ef9e1baa21a355d09a55108c54b";
oldTab.classList.add("current-tab");//current tab ka bg hmsha greish rhne wala h 

 //ek kaam or pending h
getfromSessionStorage();



function switchTab(newTab)
{
    if(newTab != oldTab)
    {
        oldTab.classList.remove("current-tab");
        oldTab=newTab;
        oldTab.classList.add("current-tab");
        
        if(!searchForm.classList.contains("active"))
        {//kya search fomr wala container is invisible if yes then make it visible 
            userInfoContainer.classList.remove("active");
            grantAccessContainer.classList.remove("active");
            searchForm.classList.add("active");
        }
        else{
            //phle m search wale tab pr tha ab your weather tab visible krana h
            searchForm.classList.remove("active");
            userInfoContainer.classList.remove("active");
              //ab m your weather tab m aa gya hu to weather display krna hoga, so lets check local storage 
              //first for cooridnates,if we have saved them there  
            getfromSessionStorage();
        }
    }
}

userTab.addEventListener("click",()=> {
    //pass clicked tab as input parameter
    switchTab(userTab);//m jis v tab pe click krunga usko maine switch tab wallle function m pass krdia
});

searchTab.addEventListener("click",()=> {
    //pass clicked tab as input parameter
    switchTab(searchTab);
});


function getfromSessionStorage()
{
    const localCoordinates = sessionStorage.getItem("user-coordinates");
    if(!localCoordinates){
        //agar local coordinates nhi mille to location access mangenge
        grantAccessContainer.classList.add("active");
    }
    else{
        const coordinates=JSON.parse(localCoordinates);
        fetchUserWeatherinfo(coordinates);
    }
}

async function fetchUserWeatherinfo(coordinates){
    const{lat,lon}=coordinates;
    //make grancontanier invisible
    grantAccessContainer.classList.remove("active");
    //make loader visible
    loadingScreen.classList.add("active");

    //API CALL
    try{
        const response= await fetch(
            `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_key}`

        );
        const data= await response.json();
//ab data aa gya tp loading screeeno ko hta denge
        loadingScreen.classList.remove("active");
        //data aa gya to user ka info dikhayenge
        userInfoContainer.classList.add("active");
        renderWeatherInfo(data);//jo data milla h usme se value nikal k put in krega hmare ui k andr jo main mainh jaise temp.etc
    }
    catch(err){
        loadingScreen.classList.remove("active");
    }

}

function renderWeatherInfo(weatherInfo){

    //phle element fetch   krne h 
     const cityName = document.querySelector("[data-cityName]");
     const countryIcon=document.querySelector("[data-countryIcon]");
     const desc=document.querySelector("[data-weatherDesc]");
     const weatherIcon=document.querySelector("[data-weatherIcon]");
     const temp=document.querySelector("[data-temp]");
     const windspeed=document.querySelector("[data-windspeed]");
     const humidity=document.querySelector("[data-humidity]");
     const cloudiness=document.querySelector("[data-cloudiness]");
     
       
     //fetch info from weatherinfo objetc and put it ui eements 
     cityName.innerText= weatherInfo?.name;
     countryIcon.src=`https://flagcdn.com/144x108/${weatherInfo?.sys?.country.toLowerCase()}.png`;
     desc.innerText=weatherInfo?.weather?.[0]?.description;
     weatherIcon.src=`http://openweathermap.org/img/w/${weatherInfo?.weather?.[0].icon}.png`;
     temp.innerText=`${weatherInfo?.main?.temp} °C`;
     windspeed.innerText= `${weatherInfo?.wind?.speed}m/s`;
     humidity.innerText=`${weatherInfo?.main?.humidity}%`;
     cloudiness.innerText=`${weatherInfo?.clouds?.all}%`;
    
}

function getLocation(){
    if(navigator.geolocation){
          navigator.geolocation.getCurrentPosition(showPosition);
    }
    else{
        //show alert for showing no geolocation
    }
}

function showPosition(position)
{
    const userCoordinates={
        lat:position.coords.latitude,
        lon:position.coords.longitude,
    }
    //coordinates ko store krenge 
    sessionStorage.setItem("user-coordinates",JSON.stringify(userCoordinates));
    fetchUserWeatherinfo(userCoordinates);
}

const grantAccessButton = document.querySelector("[data-grantAccess]");
grantAccessButton.addEventListener("click",getLocation);




//search wale ka code
let searchInput=document.querySelector("[data-searchInput]");

searchForm.addEventListener("submit",(e)=>{
    e.preventDefault();
    let cityName=searchInput.value;
    if(cityName ==="")
        return;
    else
    fetchSearchWeatherinfo(cityName);
    });

async function fetchSearchWeatherinfo(city){
    loadingScreen.classList.add("active");
    userInfoContainer.classList.remove("active");
    grantAccessContainer.classList.remove("active");


    try{
         const response =await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_key}`);
        const data = await response.json();
        loadingScreen.classList.remove("active");
        userInfoContainer.classList.add("active");
        renderWeatherInfo(data);
        }
    catch(err)
    {
        loadingScreen.classList.remove("active");
        document.getElementById("errorImage").style.display = "block"; 
    }
}
