# creamos la conexion a la base de datos

import os
from dotenv import load_dotenv
from sqlmodel import create_engine, Session, SQLModel

# creamos la conexion a la base de datos
load_dotenv()  # cargamos variables de entorno desde el archivo .env
DATABASE_URL = os.getenv("DATABASE_NEON")  # Obtiene la conexion a neon pro env
if not DATABASE_URL:
    raise ValueError("problema para conectarse a neondb revisar .env")
engine = create_engine(DATABASE_URL)

def create_db_and_tables():
    SQLModel.metadata.create_all(engine)

def get_session():
    # generando una sesion de conexion a la base de datos, con el engine que creamos antes
    # y usamos yield para no cerrar la conexion despues de usarla, sino que se mantenga abierta para futuras consultas
    with Session(engine) as session:
        yield session



