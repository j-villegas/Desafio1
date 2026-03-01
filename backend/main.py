from fastapi import FastAPI
from db.conexion import create_db_and_tables
from models.pronexo import Pronexo
from api.pronexo_api import router as pronexo_router
from fastapi.middleware.cors import CORSMiddleware




app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(pronexo_router)  # incluimos el router de pronexo_api para que las rutas definidas en ese archivo esten disponibles en la aplicacion


@app.on_event("startup")
def on_startup():
    create_db_and_tables()  # creamos la base de datos y las tablas al iniciar la aplicacion

@app.get("/")
def root():
    return {"message": "hola rexu"}