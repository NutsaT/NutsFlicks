console.log("JS running...");
// is it syncing?
const getMovieButton = document.querySelector(".getMovieButton");
let playAgainButton = document.querySelector(".play-again-btn");
const signUpButton = document.querySelector(".sign-up-button");
const signInButton = document.querySelector(".sign-in-button");
const registrationForm = document.getElementById("registrationForm");
const usernameInput = document.querySelector(".username-input");
const emailInput = document.querySelector(".email-input");
const passwordInput = document.querySelector(".password-input");
const homeIconButton =  document.getElementById("home-icon-button");
const loginForm = document.getElementById("loginForm");

let homeButton
let imageCache = {};
let posterCache={};
window.addEventListener("load", () => {
    setTimeout(() => {
        document.body.style.visibility = "visible";
    }, 100);
});


homeIconButton.addEventListener('click', async function(event){
    document.getElementById("actor-images").innerHTML=``;
    event.preventDefault();
    event.target.blur();
    //console.log("Button Has Been Clicked!");
    const title = document.querySelector(".nutsflicks-title");
    getMovieButton.classList.remove("invisible");
    // document.getElementById("registration-section").classList.remove("visible")
    await showStartScreen()

    if (!title) {
        console.warn("Title element not found!");
        return;
    }

    title.classList.remove('animate');
    void title.offsetWidth; // force reflow
    title.style.animationDirection = 'reverse';
    title.classList.add('animate');
    signUpButton.classList.remove("invisible");
    const response = await fetch("/current_game");
    const data = await response.json();
    if(data){

        const response1 = await fetch(`/load_game/${data}`);
        const game = await response1.json();

        await fetch(`/end_game/${game.session_id}`, { method: "POST" })

    };

});





usernameInput.addEventListener('input', async function (e) {
    validateUsername(e.target.value);

    async function validateUsername(value) {
        const constraint = /^[a-zA-Z0-9_]{4,15}$/;
        const errorText = document.createElement('p');
        errorText.classList="errorText errorTextUsername";
        const response = await fetch(`/register/username/${value}`);
        const userExists = await response.json();

        console.log(usernameInput,userExists);
        if (!constraint.test(value)) {
            usernameInput.style.backgroundColor="rgba(147, 0, 0, 0.202)";
            errorText.textContent="Please enter a valid username."
            if(!document.querySelector(".errorTextUsername")){
                document.querySelector(".email-input").before(errorText);
            }


        }
        else if(userExists){

            usernameInput.style.backgroundColor="rgba(147, 0, 0, 0.202)";
            errorText.textContent="Username already exists."
            if(!document.querySelector(".errorTextUsername")){
                document.querySelector(".email-input").before(errorText);
            }
        }
        
        else {
            usernameInput.style.backgroundColor="rgba(0, 0, 0, 0.195)";
            console.log("kkkkkk")
            if(document.querySelector(".errorTextUsername")){

            document.querySelector(".errorTextUsername").remove()
            // usernameError.textContent = '';
            // usernameInput.setAttribute('aria-invalid', 'false');
            }
        }
    }
});

emailInput.addEventListener('input', async function (e){
    validateEmail(e.target.value);

    async function validateEmail(value) {
        const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        const errorText = document.createElement('p');
        errorText.classList="errorText errorTextEmail";
        const response = await fetch(`/register/email/${value}`);
        const userExists = await response.json();

        if (!emailPattern.test(value)) {
            emailInput.style.backgroundColor="rgba(147, 0, 0, 0.202)";
            errorText.textContent="Please enter a valid email (name@example.com)"
            if(!document.querySelector(".errorTextEmail")){
                document.querySelector(".password-input").before(errorText);
            }else{
                document.querySelector(".errorTextEmail").remove()
                document.querySelector(".password-input").before(errorText);
            }


        } else if(userExists){
            emailInput.style.backgroundColor="rgba(147, 0, 0, 0.202)";
            errorText.textContent="Email address already exists. Try to login instead.";
            console.log("ERROR ETXT UPPDATED")
            if(!document.querySelector(".errorTextEmail")){
                document.querySelector(".password-input").before(errorText);
            }else{
                document.querySelector(".errorTextEmail").remove()
                document.querySelector(".password-input").before(errorText);

            }
        }
        
        else {
            emailInput.style.backgroundColor="rgba(0, 0, 0, 0.195)";
            console.log("kkkkkk")
            if(document.querySelector(".errorTextEmail")){
                document.querySelector(".errorTextEmail").remove()

            }
        }
    }
});

passwordInput.addEventListener('input', function (e){
    validateEmail(e.target.value);

    function validateEmail(value) {
        const passwordPattern = /^(?=.*[a-zA-Z])(?=.*\d).{6,20}$/;
        //const passwordPattern = /^(?=.*\d)/;
        const errorText = document.createElement('p');
        errorText.classList="errorText errorTextPassword";

        if (!passwordPattern.test(value)) {
            passwordInput.style.backgroundColor="rgba(147, 0, 0, 0.202)";
            errorText.textContent="Password should contain at least 6 characters, at least one letter and one digit"
            if(!document.querySelector(".errorTextPassword")){
                document.querySelector(".register-button").before(errorText);
            }


        } else {
            passwordInput.style.backgroundColor="rgba(0, 0, 0, 0.195)";
            console.log("kkkkkk")
            if(document.querySelector(".errorTextPassword")){
                document.querySelector(".errorTextPassword").remove()

            }
        }
    }
});

registrationForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    if (document.getElementById('errorText')){
    document.getElementById('errorText').remove();};

    const usernameField = document.querySelector(".username-input");
    const emailField = document.querySelector(".email-input"); 
    const passwordField = document.querySelector(".password-input"); 

    usernameField.classList.remove('animate-wrong');
    emailField.classList.remove('animate-wrong');
    passwordField.classList.remove('animate-wrong');

    void usernameField.offsetWidth;
    void emailField.offsetWidth;
    void passwordField.offsetWidth;
    const formData = new FormData(event.target);

    // You can convert this to a plain JavaScript object for easier use
    const dataObject = Object.fromEntries(formData.entries());
    console.log(formData);


    // const constraint = /^[a-zA-Z0-9_]{4,15}$/;
    // const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    // const passwordPattern = /^(?=.*[a-zA-Z])(?=.*\d).{6,20}$/;

    const username= dataObject.username;
    const email = dataObject.email;
    const password=dataObject.password;
    let allowUserIn = true
    const errorText = document.createElement('p');
    errorText.id="errorText";
    const response = await fetch("/register", {
        method: "POST",
        body: formData,
    });    
    const data = await response.json();

    if (!response.ok) {
        console.log("DETAIL",data.detail);
    };


    const invalidReasons = data.detail.split(' ');
    for (const reason of invalidReasons){
        console.log(reason)
        if (reason==="username"){
            console.log("WRONG")
            usernameField.classList.add('animate-wrong');
            allowUserIn = false
            errorText.textContent = 'Please fill out all the fields';

        };
        if (reason==="email"){
            emailField.classList.add('animate-wrong');
            allowUserIn = false

        };
        if (reason==="password"){
            passwordField.classList.add('animate-wrong');
            allowUserIn = false

        };

    }
    // if (!constraint.test(username)){
    //     console.log("WRONG")
    //     usernameField.classList.add('animate-wrong');
    //     allowUserIn = false
    //     errorText.textContent = 'Please fill out all the fields';

    // };
    // if (email==null || email=='' || !emailPattern.test(email)){
    //     emailField.classList.add('animate-wrong');
    //     allowUserIn = false

    // };
    // if (password==null || password=='' || !passwordPattern.test(password)){
    //     passwordField.classList.add('animate-wrong');
    //     allowUserIn = false

    // };
    // if(allowUserIn){
    // }
    document.querySelector(".register-button").before(errorText);

});



loginForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    if (document.getElementById('errorText')){
    document.getElementById('errorText').remove();};

    const usernameField = document.querySelector(".username-input");
    const passwordField = document.querySelector(".password-input"); 

    usernameField.classList.remove('animate-wrong');
    passwordField.classList.remove('animate-wrong');

    void usernameField.offsetWidth;
    void passwordField.offsetWidth;
    const formData = new FormData(event.target);

    const dataObject = Object.fromEntries(formData.entries());

    // const username= dataObject.username;
    // const email = dataObject.email;
    // const password=dataObject.password;

    try{

        console.log(formData)


        let allowUserIn = true
        const errorText = document.createElement('p');
        errorText.id="errorText";
        const response = await fetch("/login", {
            method: "POST",
            body: formData,
        });   
        console.log(response);

        const data = await response.json();
        // const data = await response.json();
        // const loginSuccess = await data.result;
        console.log(data);

    // document.querySelector(".login-button").before(errorText);
    } catch (error) {
        console.error( error);
        return null;
    }
});





window.addEventListener("DOMContentLoaded", async () => {
    const response = await fetch("/current_game");
    const data = await response.json();

    const response1 = await fetch(`/load_game/${data}`);

    const game = await response1.json();

    if (data===null){
        showStartScreen();
        return
    }else if(Boolean(game.correct)){
        showWinningScreen(game.session_id);
    }else if(game.current_round>=5){
        showWinningScreen(game.session_id);

    }
    
    else{
    await setUpLoadGameScreen(game.movie_id,game.poster);
    await loadGameFromState(data,true);
    }
});

document.getElementById("answer-input").addEventListener("keydown", async (event) => {
    if (document.getElementById("game-page").classList.contains("visible")==false){
        return
    }
    if (event.key === "Enter") {
        event.preventDefault();
        const value = event.target.value.trim();
        console.log("User pressed Enter:", value);
        await submitGuess(value);
        event.target.value = "";
    }
});

getMovieButton.addEventListener("click", async () => {
    //console.log("Button Has Been Clicked!");
    getMovieButton.classList.add("invisible");
    const title= document.querySelector(".nutsflicks-title");
    title.classList.remove('animate');
    void title.offsetWidth; // force reflow
    title.style.animationDirection = 'normal';
    title.classList.add('animate');

    const movie = await selectMovie();
    if (!movie) return;
    const movieId = movie.movie_id;
    history.pushState({ movieId }, "", `/movie/${movieId}`);
});


signUpButton.addEventListener("click", async () => {
    setUpRegistrationHtml();
        const title= document.querySelector(".nutsflicks-title");
    title.classList.remove('animate');
    void title.offsetWidth; // force reflow
    title.style.animationDirection = 'normal';
    title.classList.add('animate');
    signUpButton.classList.add("invisible");

});



signInButton.addEventListener("click", async () => {
    setInLoginPage();
        const title= document.querySelector(".nutsflicks-title");
    title.classList.remove('animate');
    void title.offsetWidth; // force reflow
    title.style.animationDirection = 'normal';
    title.classList.add('animate');
    signInButton.classList.add("invisible");

});





async function playAgainCallback(event){
    event.preventDefault();
    event.target.blur();
    console.log("Button Play Again Has Been Clicked!");
    const response = await fetch("/current_game");
    const data = await response.json();

    const response1 = await fetch(`/load_game/${data}`);
    const game = await response1.json();
    document.getElementById("actor-images").innerHTML=``;
    await fetch(`/end_game/${game.session_id}`, { method: "POST" })

    const movie = await selectMovie();

    if (!movie) return;
    const movieId = movie.movie_id;
    history.pushState({ movieId }, "", `/movie/${movieId}`);


};


async function homeButtonCallback(event){
    event.preventDefault();
    event.target.blur();
    //console.log("Button Has Been Clicked!");
    const title = document.querySelector(".nutsflicks-title");
    getMovieButton.classList.remove("invisible");
    if (!title) {
        console.warn("Title element not found!");
        return;
    }

    title.classList.remove('animate');
    void title.offsetWidth; // force reflow
    title.style.animationDirection = 'reverse';
    title.classList.add('animate');

    const response = await fetch("/current_game");
    const data = await response.json();

    const response1 = await fetch(`/load_game/${data}`);
    const game = await response1.json();

    await fetch(`/end_game/${game.session_id}`, { method: "POST" })


    await showStartScreen()




};


async function showStartScreen() {
    const title=document.querySelector(".nutsflicks-title")
    title.style.marginTop="150px"
    setUpStartScreenHtml()

}
function hideAllPages(){

    document.querySelectorAll(".page").forEach(el => {
        el.classList.remove("visible");
        el.classList.add("invisible")
    });
}


function setUpStartScreenHtml(){
    hideAllPages();

    homeIconButton.classList.add("invisible")
    document.getElementById("start-page").classList.add("visible");
}

function setUpRegistrationHtml(){
    hideAllPages();
    homeIconButton.classList.remove("invisible")
    document.getElementById("registration-section").classList.add("visible");
}



function setInLoginPage(){
    hideAllPages();
    homeIconButton.classList.remove("invisible")
    document.getElementById("login-section").classList.add("visible");
}



function setUpWinningScreenHtml(){

    hideAllPages();
    homeIconButton.classList.remove("invisible")

    document.getElementById('animated-warn-txt').textContent="";
    document.getElementById('animated-warn-txt').classList.remove("visible");
    document.getElementById("game-page").style.paddingTop="15px"

    document.getElementById("poster-image").src="";
    document.getElementById('movie-name-result').textContent="";
    document.getElementById('movie-year-result').textContent="";
    document.getElementById('actor-image-results').innerHTML="";
    document.getElementById("end-page").classList.add("visible");
}






async function setUpLoadGameScreen(movie_id,poster_url){
    try{
        if (imageCache[movie_id]) {
            return imageCache[movie_id];
        }
        hideAllPages();
        homeIconButton.classList.remove("invisible")

        const loadingPage = document.getElementById('loading-page');
        loadingPage.classList.add('visible');
        const actorImages = await selectActorImages(movie_id);
        //console.log(actorImages)
        
        const urls = actorImages.map(item => item[1]);
        const imagePromises = urls.map(url => loadImage(url));

        const images = await Promise.all(imagePromises);
        //console.log("imges:",images )

        //console.log(poster_url);
        const posterImage = await loadImage(poster_url);
        posterCache[movie_id] = posterImage;

        imageCache[movie_id] = images;
        //console.log(urls,images,movie_id)
        hideAllPages();

        document.getElementById("game-page").classList.add("visible");
        document.getElementById("guess-status-handler").textContent = "";
        return images;
} catch (error) {
        console.error("Error fetching movies:", error);
        return null;
    }
}


async function showWinningScreen(session_id){
    if(document.getElementById("end-page").classList.contains("visible")==true){
        //console.log("end-page already called.");
        return
    }
    setUpWinningScreenHtml()

    document.getElementById('poster-image').classList.remove('animate')
    document.getElementById('game-info-result').classList.remove('animate')
    document.querySelectorAll('.end-screen-btn').forEach(btn => {
    btn.classList.remove('animate');

    });
    const gameData = await fetch(`/load_game/${session_id}`);
    const game = await gameData.json();
    //console.log("WINNING SCREEN:",game)
    document.getElementById("actor-images").innerHTML=``;
    let colors = document.getElementById("win-colors");

    if(!Boolean(game.correct)){
        colors =document.getElementById("lose-colors")
    }
    document.getElementById('result-text').classList.remove('animate')

    colors.classList.remove('animate');
    void colors.offsetWidth; // force reflow
    colors.classList.add('animate');
    document.getElementById('result-text').classList.add('animate')

    colors.addEventListener('animationend', function() {
        this.classList.remove('animate');


    });
    const result= document.getElementById("result-text")
    let resultText;
    if(Boolean(game.correct)){
        resultText="You Guessed The Movie!"
    }else{
        resultText="You Lost!";

    }
    //console.log("GAME CORRWCT:",game.correct)
    let posterImage
    if (posterCache[game.movie_id]){
        posterImage = posterCache[game.movie_id];
        console.log("image found")
    }else{
        console.log("image not found")

        posterImage = await loadImage(game.poster);
        posterCache[game.movie_id];
    }  



    result.textContent =resultText;

    setTimeout(async() => {
        


        document.getElementById('poster-image').src = posterImage.src;
        document.getElementById('movie-year-result').textContent = game.movie_year;
        document.getElementById('game-info-result').classList.add('animate')
        document.getElementById('poster-image').classList.add('animate')

        document.querySelectorAll('.end-screen-btn').forEach(btn => {
        btn.classList.add('animate');

        });
        playAgainButton =document.querySelector(".play-again-btn")
        homeButton =document.querySelector(".home-btn")
        playAgainButton.addEventListener("click", playAgainCallback);
        //btnCancel.addEventListener("click", handleCancel);
        homeButton.addEventListener("click", homeButtonCallback);

        const imgContainer = document.getElementById("actor-image-results");
        const actorImages=await selectActorImages(game.movie_id)
        for (let i=0; i <actorImages.length; i++) {
            const outerWrapper = document.createElement("div");
            outerWrapper.style.margin = "5px";

            const innerWrapper = document.createElement("div");
            innerWrapper.style.opacity = "0";
            innerWrapper.style.transform = "translateX(-50px) rotateZ(-90deg)";
            innerWrapper.style.animation = "slideInTwirl3D 1s ease-out forwards";
            outerWrapper.style.display = "flex"
            outerWrapper.style.flexDirection="column"
            outerWrapper.style.alignItems="center";

            let url = actorImages[i][1];

            const imgEl = await loadImage(url);
            const actorName = document.createElement("p");





            actorName.textContent = actorImages[i][0].toUpperCase();
            innerWrapper.appendChild(imgEl);
            outerWrapper.appendChild(innerWrapper);
            outerWrapper.appendChild(actorName);
            const wrappers = Array.from(imgContainer.children);

            // Record
            const firstRects = wrappers.map(el => el.getBoundingClientRect());

            // Append
            imgContainer.appendChild(outerWrapper);

            innerWrapper.classList.add(`actor-${i}-img`);
            actorName.classList.add(`actor-${i}`);

            // Force reflow
            void imgContainer.offsetHeight;

            // Measure
            const lastRects = wrappers.map(el => el.getBoundingClientRect());

            // Animate
            wrappers.forEach((el, index) => {
                const deltaX = firstRects[index].left - lastRects[index].left;
                const deltaY = firstRects[index].top - lastRects[index].top;

                if (deltaX || deltaY) {
                    el.style.transition = "none";
                    el.style.transform = `translate(${deltaX}px, ${deltaY}px)`;

                    requestAnimationFrame(() => {
                        el.style.transition = "transform 0.4s ease";
                        el.style.transform = "";
                    });
                }
            });
        }
        const container = document.getElementById("movie-name-result");
        let index = 0;
        container.innerHTML=``;
        const movieName=game.movie_name
        const minLength = Math.round(movieName.length -3);	
        if (movieName.length >=23){
            container.style.height="90px";
        }else{
            container.style.height='auto';
        }

        let complited =false
        function typeWriter(complited) {
            if(document.getElementById("end-page").classList.contains("visible")==false){
                //console.log("ITS INVISIBLE");
                return
            }
            if (index < movieName.length && complited===false) {
                let htmlString = container.innerHTML;
                htmlString= htmlString.slice(0, -1);
                container.innerHTML=htmlString;
                container.innerHTML += movieName[index] === "\n" ? "<br>" : movieName[index];
                container.innerHTML+="|";
                if (index===movieName.length-1){
                    complited=true

                }
                index++;

                setTimeout(() => typeWriter(complited), 50);
            
            }
            else if(complited===true && index>movieName.length-minLength-1) {
                if(index===movieName.length){
                    index--;
                    setTimeout(() => typeWriter(complited), 1000);
                }
                else{
                    let htmlString = container.innerHTML;
                    htmlString= htmlString.slice(0, -2);
                    container.innerHTML=htmlString;
                    container.innerHTML+="|";

                    if(index===movieName.length-minLength){
                        complited=false
                        setTimeout(() => typeWriter(complited), 1000);


                }else{
                
                    index--;
                    setTimeout(() => typeWriter(complited), 200);
                }
            }
}

            
        }
        typeWriter(complited);
    }, 1700);

}



async function selectMovie() {
    try {
        const fetchSessionId= await fetch(`/start_game`, { method: "POST" })
        const sessionId = await fetchSessionId.json();
        const gameData = await fetch(`/load_game/${sessionId}`);
        let game = await gameData.json();
        await setUpLoadGameScreen(game.movie_id,game.poster);
        await loadGameFromState(sessionId);
    } catch (error) {
        console.error("Error fetching movies:", error);
        return null;
    }
}

async function selectActorImages(movieId){
    try {
        const selectedActorList = await fetch(`/api/actor_imgs/${movieId}`);
        const actorImages = await selectedActorList.json();
        console.log(actorImages);
        return actorImages

    } catch (error) {
        console.error("Error fetching actors:", error);
        return null;
    }

}



function loadImage(url) {
    try{
        if (url ==='' || url ===null || !url){
            url = return404Image()
            console.log(url)
            console.log("RETURNED 404 IMAGE.")
        };  
        return new Promise((resolve, reject) => {
            //console.log(url);
            const img = new Image();
            img.src = url;
            img.onload = () => resolve(img);   // resolve when loaded
            img.onerror = () => img.src = return404Image();   // reject if failed
        });
}catch (error) {
        console.error("Error fetching images:", error);
        return null;

    }
}


function return404Image(){
    const unknownUrls=[
            "https://i.ibb.co/Q3MLSVfP/404-actor-5.png",
            "https://i.ibb.co/jZz0Cn70/404-actor-2.png",
            "https://i.ibb.co/9Hkb7PrX/404-actor-1.png",
            "https://i.ibb.co/xqqhc5Vh/404-actor-2.png",
            "https://i.ibb.co/qFNnq6b0/404-actor-3.png",
            "https://i.ibb.co/tMvD6syV/404-actor-4.png",
        ]
    const randomIndex = Math.floor(Math.random() * unknownUrls.length);
    return unknownUrls[randomIndex]

}




async function loadGameFromState(sessionId,reloaded=false,correct=null){


    // document.getElementById("answer-input-div").style.display = "flex";
    // document.getElementById("answer-input-div").innerHTML =`<input type="text" id="answer-input" placeholder="Type your guess here..." autocomplete="off">`;
    //console.log("SESSION STATE:",sessionId)
    const gameData = await fetch(`/load_game/${sessionId}`);
    let game = await gameData.json();
    let images
    //const images = await setUpLoadGameScreen(game.movie_id,game.poster);
    if (imageCache[game.movie_id]){
        images=imageCache[game.movie_id];
        console.log('image found',images)

    }else{
        images = await setUpLoadGameScreen(game.movie_id,game.poster)
        imageCache[game.movie_id]= images;

        console.log('image not found')

    }
    
    const animatedWarn = document.getElementById("animated-warn-txt");


    if (Boolean(game.animated)){
        if(reloaded || game.current_round===0 ){      
            document.getElementById("game-page").style.paddingTop="5px";
            animatedWarn.classList.add("visible");
            animatedWarn.textContent = "⚠️ WARNING: THE SELECTED FILM IS ANIMATED";}

    }else{
        animatedWarn.textContent="";
        animatedWarn.classList.remove("visible");
        document.getElementById("game-page").style.paddingTop="15px"

    }

    try {

        // const actorImages = await selectActorImages(game.movie_id)
        // let urls = actorImages.map(item => item[1]);

        // const imagePromises = await urls.map(url => loadImage(url));
        // const images = await Promise.all(imagePromises);

        const imgContainer = document.getElementById("actor-images");
        //console.log("what do we have here",actorImages)
        let i = game.current_round
        if (reloaded){
            i=0
            //console.log("RELOADED")
        }



        for (i; i < game.current_round+1; i++) {
            const outerWrapper = document.createElement("div");
            outerWrapper.style.margin = "5px";

            const innerWrapper = document.createElement("div");
            innerWrapper.style.opacity = "0";
            innerWrapper.style.transform = "translateX(-50px) rotateZ(-90deg)";
            innerWrapper.style.animation = "slideInTwirl3D 1s ease-out forwards";
            let imgEl = images[i]


            innerWrapper.appendChild(imgEl);
            outerWrapper.appendChild(innerWrapper);
            const wrappers = Array.from(imgContainer.children);

            // Record
            const firstRects = wrappers.map(el => el.getBoundingClientRect());

            // Append
            imgContainer.appendChild(outerWrapper);

            // Force reflow
            void imgContainer.offsetHeight;

            // Measure
            const lastRects = wrappers.map(el => el.getBoundingClientRect());

            // Animate
            wrappers.forEach((el, index) => {
                const deltaX = firstRects[index].left - lastRects[index].left;
                const deltaY = firstRects[index].top - lastRects[index].top;

                if (deltaX || deltaY) {
                    el.style.transition = "none";
                    el.style.transform = `translate(${deltaX}px, ${deltaY}px)`;

                    requestAnimationFrame(() => {
                        el.style.transition = "transform 0.4s ease";
                        el.style.transform = "";
                    });
                }
            });
        }

        const textOptions = [
            "Incorrect",
            "Nah...",
            "Wrong!",
            "Try harder",
            "Nope.",
            "Ummm... no.",
            "Not correct.",
            "Liarrrr!",
            "Lol",
            "Whut...",
            "Try again",
            "No, babe",
            "You shall not pass!"]
        let text = textOptions[Math.floor(Math.random() * textOptions.length)]
        if (correct===false){
            if (game.current_round===1){
                text = "Incorrect"
            }
            const statusContainer = document.getElementById("guess-status-handler");
            statusContainer.innerHTML= (`<p id="guess-status-text">${text}</p>`)
            const guessText = document.getElementById("guess-status-text")
            // guessStatusText.style.opacity = "0";
            // guessStatusText.style.transform = "translateX(-50px) rotateZ(-90deg)";
            setTimeout(() => {
            //console.log("This runs after 2 seconds");
            guessText.remove();
            }, 10000);
    
    
        }
    } catch (err) {
        console.error("Error fetching movie:", err);
        const container = document.getElementById("game-page");
        container.innerHTML += "<p>Movie not found.</p>";
        
    }

}


async function submitGuess(guess) {
    if(!guess){guess="None"}
    if(document.getElementById("game-page").classList.contains("visible")==false){
        //console.log("Not actively playing.");
        return
    }
    await fetch(`/round_up/${guess}`, { method: "POST" })
    const response = await fetch("/current_game");
    const data = await response.json();

    const response1 = await fetch(`/load_game/${data}`);

    const game = await response1.json();
    //console.log("GAME1",game)


    if (Boolean(game.correct)|| game.current_round>4){
        //await fetch(`/end_game/${game.session_id}`, { method: "POST" })
        await showWinningScreen(game.session_id)
    }else{
        await setUpLoadGameScreen(game.movie_id,game.poster);
        await loadGameFromState(game.session_id,false,false)

    }

}
document.addEventListener('DOMContentLoaded', () => {
    const interBubble = document.querySelector('.interactive');

    if (!interBubble) return; // safety check in case element is missing

    let curX = 0;
    let curY = 0;
    let tgX = 0;
    let tgY = 0;

    function move() {
        curX += (tgX - curX) / 20;
        curY += (tgY - curY) / 20;
        interBubble.style.transform = `translate(${Math.round(curX)}px, ${Math.round(curY)}px)`;
        requestAnimationFrame(move);
    }

    window.addEventListener('mousemove', (event) => {
        tgX = event.clientX;
        tgY = event.clientY;
    });

    move();
});

document.body.classList.add("animate");