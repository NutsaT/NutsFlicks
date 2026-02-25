import mysql.connector
from mysql.connector import Error


def get_db_connection():
    try:
        connection = mysql.connector.connect(
            host="localhost",  # always localhost when using the SSH tunnel
            port=3306,         # local port you forwarded
            user="root",       # or your dedicated MySQL user
            password="0131",
            database="nutsflicks",
            ssl_disabled=True

        )
        if connection.is_connected():
            print("Connected to database")
            return connection
    except Error as e:
        print(f"Error connecting to database: {e}")
        return None
    
def create_session(session_id,movie):
    db = get_db_connection()
    cursor = db.cursor(dictionary=True)
    animated = is_animated(movie["movie_id"])

                                                            # session_id char(36) PK
                                                            # movie_id bigint
                                                            # movie_name varchar(255)
                                                            # movie_year int
                                                            # poster text 
                                                            # animated tinyint(1)
                                                            # current_round int
                                                            # correct tinyint(1)
                                                            # correct_at_round int
                                                            # created_at timestamp
    cursor.execute("INSERT INTO sessions VALUES(%s,%s,%s,%s,%s,%s,0,false,0,false,UTC_TIMESTAMP())"
                   ,(session_id,movie["movie_id"],movie["movie_name"],
                     movie["release_year"],movie["poster_url"],animated))
    db.commit()

    cursor.close()
    db.close()

def load_session(session_id):
    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    cursor.execute("SELECT * FROM sessions WHERE session_id=%s",(session_id,))
    row= cursor.fetchone()
    return row

def update_game(session_id, current_round, correct):
    db = get_db_connection()
    cursor = db.cursor()
    try:
        cursor.execute(
            "UPDATE sessions SET current_round=%s, correct=%s, correct_at_round=%s WHERE session_id=%s",
            (current_round, correct, current_round if correct else 0, session_id)
        )
        db.commit()
    finally:
        cursor.close()
        db.close()
 
def check_active(session_id):
    db = get_db_connection()
    cursor = db.cursor(dictionary=True)
    
    cursor.execute("SELECT game_over FROM sessions WHERE session_id=%s",(session_id,))

    row=cursor.fetchone()
    if not row:
        return False
    if row["game_over"]==False:
        return True
    else:
        return False
    

def get_movies_db():
    db = get_db_connection()
    cursor = db.cursor(dictionary=True)


    cursor.execute("SELECT * FROM movies")
    movies=[{
    "movie_id": 0
    }]
    movies += cursor.fetchall()
    cursor.close()
    db.close()
    return movies

def get_actor_imgs(movie_id):
    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    cursor.execute("SELECT * FROM movie_cast WHERE movie_id=%s ORDER BY position", (movie_id,))
    actors = cursor.fetchall()
    cursor.close()
    
    cursor = db.cursor()
    image_urls = []

    for actor in actors:
        cursor.execute("SELECT actor_name, image_url FROM actors WHERE actor_id=%s", (actor["actor_id"],))
        row = cursor.fetchone()
        # convert dict to array [actor_name, image_url]
        if row:
            image_urls.append([row[0], row[1]])  # row[0]=actor_name, row[1]=image_url
    
    cursor.close()
    db.close()
    return image_urls


def end_game(seassion_id):
    db=get_db_connection()
    cursor= db.cursor()
    cursor.execute("UPDATE sessions SET game_over=true WHERE session_id=%s",(seassion_id,))
    db.commit()
    db.close()


def is_animated(movie_id):
    db=get_db_connection()
    cursor= db.cursor()
    cursor.execute("SELECT genre FROM movies WHERE movie_id = %s", (movie_id,))
    row = cursor.fetchone()
    cursor.close()
    db.close()
    return bool(row and "Animation" in row[0])

print(check_active(2))