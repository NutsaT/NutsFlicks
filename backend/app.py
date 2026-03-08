from fastapi import FastAPI, HTTPException,Request, Response,Form
from . import db
from . import utils
from fastapi.templating import Jinja2Templates
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
import os,uuid,random
from fastapi.responses import JSONResponse
from fastapi.responses import HTMLResponse
from typing import Annotated
import argon2, re
ph = argon2.PasswordHasher()
app = FastAPI()
#@app.get("/", response_class=HTMLResponse)
#async def root():
#    return "<h1>NutsFlicks is running!</h1>"
frontend_dir = "frontend"
app.mount("/static", StaticFiles(directory="resources"), name="static")

games=[]

@app.post("/start_game")
def start_game(response: Response):
    try:
        session_id = str(uuid.uuid4())
        movies = load_movies()
        movie = random.choice(movies)
    #     movie=  {
    # "movie_id": 46,
    # "movie_file": None,
    # "idx": 1222064,
    # "movie_name": "River of Blood",
    # "timestamp": None,
    # "weight": 0,
    # "genre": "Horror, Thriller",
    # "release_year": 2024,
    # "summary": "Four kayakers take the wrong river into a jungle inhabited by a tribe of merciless cannibals.",
    # "poster_url": "https://image.tmdb.org/t/p/w500/7lkm4eAvHy1uCs48GEwMxgwNdgd.jpg"
    #     }
        if not movie:
            start_game()
            raise HTTPException(status_code=404, detail="Movie not found")
        db.create_session(session_id,movie)
        response.set_cookie(key="session_index", value=session_id)
        print("message", "Game started")

        return session_id
    except Exception as e:
        print("ERRROORRR",e)




@app.post("/round_up/{guess}")
def round_up(request: Request,guess):

    session_id = request.cookies.get("session_index")
    print("SESSION_ID:",session_id)
    game = db.load_session(session_id)
    game["current_round"] +=1
    game["correct"] = utils.find_matching_movie(guess,game["movie_name"])
    db.update_game(session_id,game["current_round"],game["correct"])
    return game

@app.post("/end_game/{session_id}")
def end_game(request: Request,session_id):
    db.end_game(session_id)
    #game = next((s for s in games if s['session_id'] == session_id), None)
    #games.remove(game)
    return

username_re = re.compile(r'^[a-zA-Z0-9_]{4,15}$')
email_re = re.compile(r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$')
password_re = re.compile(r'^(?=.*[a-zA-Z])(?=.*\d).{6,20}$')


@app.post("/register")
def register(
    username: str = Form(default=""), 
    email: str = Form(default=""), 
    password: str = Form(default="")
):
    hashed_psw = ph.hash(password)
    register_user=True
    detail_txt = ''

    user_exists_username= db.authenticate_registration_username(username)
    user_exists_email=db.authenticate_registration_email(email)

    if not username_re.match(username):
        register_user=False
        detail_txt+=' username'
    if not email_re.match(email):
        register_user=False
        detail_txt+=' email'
    if not password_re.match(password):
        register_user=False
        detail_txt+=' password'
    
    if not register_user:
        raise HTTPException(status_code=400, detail=detail_txt)

    if user_exists_username:
        register_user=False
        raise HTTPException(status_code=400, detail="username exists")
    if user_exists_email:
        register_user=False
        raise HTTPException(status_code=400, detail="email exists")
    


    if register_user:
        db.register_user(username,email,hashed_psw)



    # try:
    #     ph.verify(hashed_psw,stored_psw)
    #     print("CORRECT")
    # except:
    #     print("INCORRECT")
    

@app.get("/register/username/{username}")
def authenticate_username(username:str):
    return db.authenticate_registration_username(username)


@app.get("/register/email/{email}")
def authenticate_email(email:str):
    return db.authenticate_registration_email(email)


@app.post("/login")
def login(
    username: str = Form(default=""), 
    password: str = Form(default="")
):
    print(username)
    # hashed_psw = ph.hash(password)
    stored_psw= db.return_password(username)
    try:
        ph.verify(stored_psw,password)
        print("CORRECT")
        return True
    except:
        print("INCORRECT")
        return False
    



@app.get("/load_game/{session_id}")
def load_game(session_id):
    game = db.load_session(session_id)
    return game


@app.get("/current_game")
def current_game(request: Request):
    session_id = request.cookies.get("session_index")
    current = db.check_active(session_id)
    
    if current==False:
        return None
    
    return session_id

def load_movies():
    movies = db.get_movies_db()
    return movies

@app.get("/")
def serve_home():
    return FileResponse(os.path.join(frontend_dir, "index.html"))

@app.get("/style.css")
def serve_css():
    return FileResponse(os.path.join(frontend_dir, "style.css"))

@app.get("/index.js")
def serve_js():
    return FileResponse(os.path.join(frontend_dir, "index.js"))

@app.get("/api/movies")
def get_movies(limit: int =None):
    movies=load_movies()
    return movies[:limit]




@app.get("/api/movies/{movie_id}")
def get_movie(movie_id:int):
    movies = load_movies()
    movie = next((m for m in movies if m['movie_id'] == movie_id), None)
    if not movie:
        raise HTTPException(status_code=404, detail="Movie not found")

    return JSONResponse({
        "movie": movie,
        "session_id": None
    })

@app.get("/api/actor_imgs/{movie_id}")
def get_actors(movie_id:int):
    try:
        imgs= db.get_actor_imgs(movie_id)
        return imgs[-5:]
    except Exception as e:
        raise HTTPException(status_code=404,detail=f"Not Found: {e}")



@app.get("/movie/{movie_id}")
def serve_movie_page(movie_id: int):
    index_path = os.path.join("frontend", "index.html")
    return FileResponse(index_path)

stored_psw = ph.hash("asd123")


# def test(password):
#     hash=
#     try:
#         ph.verify(,stored_psw)
#         print("CORRECT")
#         return True
#     except:
#         print("INCORRECT")
#         return False
    
# print(test("asd123"))