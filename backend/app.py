from fastapi import FastAPI, HTTPException,Request, Response
from . import db
from . import utils
from fastapi.templating import Jinja2Templates
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
import os,uuid
from fastapi.responses import JSONResponse
from fastapi.responses import HTMLResponse

app = FastAPI()
#@app.get("/", response_class=HTMLResponse)
#async def root():
#    return "<h1>NutsFlicks is running!</h1>"
frontend_dir = "frontend"

games=[]

@app.post("/start_game/{movie_id}")
def start_game(response: Response,movie_id: int):
    try:
        session_id = str(uuid.uuid4())
        
        movies = load_movies()
        movie = next((m for m in movies if m['movie_id'] == movie_id), None)
        if not movie:
            raise HTTPException(status_code=404, detail="Movie not found")
        
        db.create_session(session_id,movie)
        # games.append({
        #     "session_id": session_id,
        #     "movie_id": movie["movie_id"],
        #     "movie_name": movie["movie_name"],
        #     "movie_year": movie["release_year"],
        #     "poster": movie["poster_url"],
        #     "animated": is_animated,
        #     "round": 0,
        #     "correct": False,
        #     "actors": imgs
        # })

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

