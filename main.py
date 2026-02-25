import uvicorn
from fastapi import FastAPI, HTTPException,Request
from backend import db
from fastapi.templating import Jinja2Templates
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
import os


if __name__ == "__main__":
    
    uvicorn.run(app="backend.app:app",host="0.0.0.0",port=8000,reload=True)