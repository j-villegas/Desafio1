# para hacer la api, necesitamos importar


from fastapi import APIRouter, Depends, File, UploadFile
from sqlmodel import Session, select, delete
from sqlalchemy import func
from db.conexion import get_session
from models.pronexo import Pronexo
import pandas as pd
import io


# funcion para que convierta los Si/No a booleanos
def si_no_booleano(valor):
    if valor == "Si":
        return True
    elif valor == "No":
        return False
    else:
        return None  # en caso por si no viene con nada


router = APIRouter()


# acá subimos el pronexo y parseamos los datos del excel a la bd
@router.post("/pronexo/subir_pronexo/")
# porque async, pq no es una operacion que se ejecuta altiro, sino que tiene que esperar a que el usuario suba el archivo, entonces es una operacion asincrona
async def create_pronexo(
    archivo: UploadFile = File(...), session: Session = Depends(get_session)
):
    # parseamos el excel y lo guardamos en la bd

    # Pasos: 1- leer el archivo excel, 2- parsear los datos, 3- guardar los datos en la bd

    archivo = await archivo.read()  # leemos el archivo excel
    # usamos bytesIO para leer el archivo ya que el archivo excel se sube como un archivo binario y se usa panda para parsear sus datos
    buffer = io.BytesIO(archivo)  # creamos un buffer para leer el archivo excel
    # creamos el dataframe y leemos el excel con pandas
    df = pd.read_excel(buffer, sheet_name="Sheet1", header=2)
    print(df.columns.tolist())
    df.columns = df.columns.str.strip()
    session.exec(delete(Pronexo))
    session.commit()

    # 2. parseamos los datos del dataframe y los hacemos coincidir con los campos del pronexxo
    for indice, row in df.iterrows():
        nuevo_pronexo = Pronexo(
            pro_documento=row["Documento"],
            pro_documento_tipo=row["Doc. de"],
            pro_rut_contratista=row["RUT contratista"],
            pro_contratista=row["Contratista"],
            pro_en_plazo=si_no_booleano(row["En plazo"]),
            pro_rut_trabajador=row["RUT trabajador"],
            pro_nombre_trabajador=row["Trabajador"],
            pro_servicio=row["Servicio"],
            pro_periodo=row["Período"],
            pro_fte=row["FTE"],
            pro_fecha=row["Fecha carga"],
            pro_fecha_tope_revision=row["Fecha tope revisión"],
            pro_ind_acceso=si_no_booleano(row["Ind. Acceso"]),
            pro_ind_pago=si_no_booleano(row["Ind. Pago"]),
        )
        session.add(nuevo_pronexo)  # agregamos el nuevo pronexo a la sesion
    session.commit()  # guardamos los cambios en la bd
    return {"message": "Pronexo subido", "cantidad_de_registros": len(df)}


@router.get("/pronexo/reporte/")
def get_reporte(session: Session = Depends(get_session)):

    # hacemos la query en bd para mostrar el resumen del pronexo
    # query que quiero traducir a postgre:
    #  select pro_contratista, pro_periodo, count(pro_documento) from pronexo group by pro_contratista, pro_periodo;
    reporte = (select(
        Pronexo.pro_contratista.label("contratista"),
        Pronexo.pro_periodo.label("periodo"),
        func.count(Pronexo.pro_documento).label("cant_de_documentos"),
    )
        .group_by(Pronexo.pro_contratista, Pronexo.pro_periodo)
        .order_by(
            func.sum(func.count(Pronexo.pro_documento))
                .over(partition_by=Pronexo.pro_contratista)
                .desc(),
            Pronexo.pro_contratista.asc(),
            Pronexo.pro_periodo.desc())
    )
    # ordenamos por cantidad de docs
    # transformamos el resultado de la query a un formato que se pueda devolver
    # como json al frontend, para eso usamos .all() para obtener todas las filas de la query y los devolvemos como una lista de diccionarios con las claves contratista, periodo y cant_de_documentos.
    resultado = session.exec(reporte).all()

    return [
        {
            "contratista": r.contratista,
            "periodo": r.periodo,
            "cant_de_documentos": r.cant_de_documentos,
        }
        for r in resultado
    ]
