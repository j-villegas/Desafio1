# primer modelo

from datetime import datetime 
# porque va typing? va para usar el Optional, que es para decir que un campo puede ser o none, o tomar un valor
# en este caso toma int, va el optional porque cuando poblemos la bd, el id se va a generar automaticamente e inicialmente va a ser none
# hasta que le asignemos un valor por primera vez


from typing import Optional
from sqlmodel import SQLModel, Field


class Pronexo(SQLModel, table=True):
    # POSIBLE MEJORA, USAR UUID
    pro_id: Optional[int] = Field(default=None, primary_key=True)
    pro_documento: str
    pro_documento_tipo: str
    pro_rut_contratista: str
    pro_contratista: str
    pro_en_plazo: Optional[bool] = None
    pro_rut_trabajador: Optional[str] = None
    pro_nombre_trabajador: Optional[str] = None
    pro_servicio: Optional[str] = None
    pro_periodo: str
    pro_fte: datetime
    pro_fecha: datetime
    pro_fecha_tope_revision: datetime
    pro_ind_acceso: Optional[bool] = None
    pro_ind_pago: Optional[bool] = None






