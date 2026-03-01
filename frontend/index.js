console.log("JS running...");
// is it syncing?
const getMovieButton = document.querySelector(".getMovieButton");
let playAgainButton
let homeButton

window.addEventListener("load", () => {
    setTimeout(() => {
        document.body.style.visibility = "visible";
    }, 100);
});


 
window.addEventListener("DOMContentLoaded", async () => {
    const response = await fetch("/current_game");
    const data = await response.json();

    const response1 = await fetch(`/load_game/${data}`);

    const game = await response1.json();
    //console.log("IS THERE STILL DATA?",data,game)

    if (data===null){
        showStartScreen();
        return
    }else if(Boolean(game.correct)){
        showWinningScreen(game.session_id);
    }else if(game.current_round>=5){
        showWinningScreen(game.session_id);

    }
    
    else{
    //console.log("DATA:",data)
    await loadGameFromState(data,true);
    }
});

document.getElementById("answer-input").addEventListener("keydown", async (event) => {
    if (event.key === "Enter") {
        const value = event.target.value.trim();
        //console.log("User pressed Enter:", value);
        await submitGuess(value);
        event.target.value = "";
    }
});

getMovieButton.addEventListener("click", async () => {
    //console.log("Button Has Been Clicked!");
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



async function playAgainCallback(){
    //console.log("Button Has Been Clicked!");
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


async function homeButtonCallback(){
    //console.log("Button Has Been Clicked!");
    const title = document.querySelector(".nutsflicks-title");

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
    //const movie = await selectMovie();
    // if (!movie) return;
    // const movieId = movie.movie_id;
    // history.pushState({ movieId }, "", `/movie/${movieId}`);




};


async function showStartScreen() {
    const title=document.querySelector(".nutsflicks-title")
    title.style.marginTop="150px"
    setUpStartScreenHtml()
//     document.getElementById("start-page").style.display = "flex";

//     document.getElementById("game-page").innerHTML =`
//         <div id="actor-images"></div>
//         `;
//     const answerInput= document.getElementById("answer-input-div")
//     if(answerInput.style.display==="flex "){
//         answerInput.innerHTML =``
//     }
// } 

}
function hideAllPages(){
    document.querySelectorAll(".page").forEach(el => {
        el.classList.remove("visible");
    });
}


function setUpStartScreenHtml(){
    hideAllPages();
    document.getElementById("start-page").classList.add("visible");
}

function setUpWinningScreenHtml(){

    hideAllPages();
    document.getElementById("poster-image").src="";
    document.getElementById('movie-name-result').textContent="";
    document.getElementById('movie-year-result').textContent="";
    document.getElementById('actor-image-results').innerHTML="";
    document.getElementById("end-page").classList.add("visible");
}

function setUpLoadGameScreen(){
    hideAllPages();
    document.getElementById("game-page").classList.add("visible");
    document.getElementById("guess-status-handler").textContent = "";

}
// function setUpLoadGameScreen(){

//     document.getElementById("end-page").style.display="none";
//     document.getElementById("start-page").style.display = "none";
//     document.getElementById("game-page").style.display = "flex";
//     document.getElementById("guess-status-handler").style.display="flex";
//     document.getElementById("guess-status-handler").textContent = "";
// }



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


    result.textContent =resultText;

    setTimeout(async() => {
        
        document.getElementById('poster-image').src = game.poster;
       // document.getElementById('movie-name-result').textContent = game.movie_name.toUpperCase();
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
        const response = await fetch("/api/movies");
        const movies = await response.json();
        const maxMovies = movies.length;

        if (maxMovies === 0) return null;

        const movieIndex = Math.floor(Math.random() * maxMovies); // 0-indexed
        const fetchSessionId= await fetch(`/start_game/${movieIndex}`, { method: "POST" })
        const sessionId = await fetchSessionId.json();
        await loadGameFromState(sessionId);
    } catch (error) {
        console.error("Error fetching movies:", error);
        return null;
    }
}

async function selectActorImages(movieId){
    try {
        const selectedActorList = await fetch(`/api/actor_imgs/${movieId}`);
        //console.log(movieId)
        const actorImages = await selectedActorList.json();
        //console.log("Actors:",actorImages)
        return actorImages
        // const movie = await selectedMovieResponse.json();
    } catch (error) {
        console.error("Error fetching movies:", error);
        return null;
    }

}


function loadImage(url) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.src = url;
        img.onload = () => resolve(img);   // resolve when loaded
        img.onerror = () => reject(url);   // reject if failed
    });
    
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
    setUpLoadGameScreen();
    // document.getElementById("answer-input-div").style.display = "flex";
    // document.getElementById("answer-input-div").innerHTML =`<input type="text" id="answer-input" placeholder="Type your guess here..." autocomplete="off">`;
    //console.log("SESSION STATE:",sessionId)
    const gameData = await fetch(`/load_game/${sessionId}`);
    const game = await gameData.json();
    // game.movie_id = 9;
    // game.animated=true;
    //console.log("GAME:",game)
    const animatedWarn = document.getElementById("animated-warn-txt");

    if (Boolean(game.animated)){
        if(reloaded || game.current_round===0 ){      
            document.getElementById("game-page").style.paddingTop="5px";
            animatedWarn.classList.add("visible");
            animatedWarn.textContent = "⚠️ WARNING: THE SELECTED FILM IS ANIMATED";}

    }else{
        animatedWarn.classList.remove("visible");
        animatedWarn.textContent="";
        document.getElementById("game-page").style.paddingTop="15px"

    }

    try {

        const actorImages = await selectActorImages(game.movie_id)
        const unknownUrl = return404Image()

        const imgContainer = document.getElementById("actor-images");
        //console.log("what do we have here",actorImages)
        let i = game.current_round
        if (reloaded){
            i=0
            //console.log("RELOADED")
        }
        const urls = actorImages.map(item => item[1]);

        const imagePromises = await urls.map(url => loadImage(url));
        const images = await Promise.all(imagePromises);
        for (i; i < game.current_round+1; i++) {
            const outerWrapper = document.createElement("div");
            outerWrapper.style.margin = "5px";

            const innerWrapper = document.createElement("div");
            innerWrapper.style.opacity = "0";
            innerWrapper.style.transform = "translateX(-50px) rotateZ(-90deg)";
            innerWrapper.style.animation = "slideInTwirl3D 1s ease-out forwards";
            let url;
            if(!actorImages[i] || actorImages[i][1]===''){
                url = unknownUrl;

            }else{
                url = actorImages[i][1];

            }

            const imgEl = images[i]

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