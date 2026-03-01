// Regla: el `type` en frontend debe reflejar exactamente el JSON que responde el endpoint backend.
// Si cambia la respuesta del backend, tengo que actualizar este type.

// Contrato API: backend -> frontend.
// El type debe tener los mismos campos y tipos que devuelve FastAPI.
export type SubirPronexoResponse = {
  message: string;
  cantidad_de_registros: number;
};

export type ReporteResponse = {
  contratista: string;
  periodo: string;
  cant_de_documentos: number;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL;
if (!API_URL) {
  throw new Error("la url no está definida");
}

// creamos la api para subir el pronexo
export async function subirPronexo(file: File): Promise<SubirPronexoResponse> {
  const formData = new FormData();
  formData.append("archivo", file);

  const res = await fetch(`${API_URL}/pronexo/subir_pronexo/`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    throw new Error(`Error ${res.status} al subir pronexo`);
  }

  return res.json();
}

// aca lo que hacemos es definir una función asincrónica que hace una
// petición GET a la API para obtener el reporte, y luego devuelve
// la respuesta en formato JSON. Si la respuesta no es exitosa,
// se lanza un error con el código de estado correspondiente.
export async function getReporte(): Promise<ReporteResponse[]> {
  // accedemos a la url de la API y hacemos una petición GET al endpoint /pronexo/reporte/
  // que está en el backend, y le decimos que no queremos cachear la respuesta.
  const res = await fetch(`${API_URL}/pronexo/reporte/`, {
    method: "GET",
    // tipos de cache: "no-store" significa que no queremos que la respuesta se almacene en caché,
    // "reload" significa que queremos que la respuesta se vuelva a cargar cada vez que se haga la petición,
    // "force-cache" significa que queremos que la respuesta se almacene en caché y se use la versión almacenada si está disponible,
    // "only-if-cached" significa que queremos usar la versión almacenada en caché si está disponible, pero no hacer una nueva petición si no lo está.
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Error ${res.status} al obtener reporte`);
  }

  return res.json();
}
