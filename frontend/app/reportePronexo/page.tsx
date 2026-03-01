"use client";

import {
  useEffect,
  useState,
  type SubmitEventHandler,
  type ChangeEventHandler,
} from "react";
import { getReporte, subirPronexo, type ReporteResponse } from "../lib/api";

export default function ReportePronexoPage() {
  // defino el estado para almacenar el reporte, el archivo seleccionado,
  //  los estados de carga y subida, y los mensajes de éxito y error.
  const [dataReporte, setDataReporte] = useState<ReporteResponse[]>([]);
  const [archivoExcel, setArchivoExcel] = useState<File | null>(null);
  // estaCargandoReporte se usa para mostrar un mensaje de carga mientras se obtiene el reporte del backend,
  // y estaSubiendoArchivo se usa para deshabilitar el formulario mientras se sube el archivo al backend.
  const [estaCargandoReporte, setEstaCargandoReporte] = useState(true);
  const [estaSubiendoArchivo, setEstaSubiendoArchivo] = useState(false);

  // mensajeExito se usa para mostrar un mensaje de éxito después de subir el archivo,
  // y mensajeError se usa para mostrar un mensaje de error si ocurre algún problema al cargar el reporte o subir el archivo.
  const [mensajeExito, setMensajeExito] = useState("");
  const [mensajeError, setMensajeError] = useState("");

  //   funcion async porque espera a que subamos un archivo
  async function cargarReporte() {
    // primero seteamos el mensaje de error a vacío para limpiar cualquier error anterior
    // luego hacemos la petición para obtener el reporte,
    // y si es exitosa, actualizamos el estado con los datos del reporte.
    // Si ocurre un error, capturamos el error y actualizamos el mensaje de error
    // con la información correspondiente. Finalmente, independientemente de si la petición
    // fue exitosa o no, seteamos el estado de carga del reporte a false para indicar que
    // ya no estamos cargando.

    // try: código principal.
    // catch: manejo de error.
    // finally: se ejecuta siempre (haya éxito o error).
    try {
      setMensajeError("");
      const data = await getReporte();
      setDataReporte(data);
    } catch (error) {
      // aquí verificamos si el error es un Error para obtener su mensaje,
      // y si no lo es, mostramos un mensaje genérico de error al cargar el reporte.
      setMensajeError(
        error instanceof Error ? error.message : "Error al cargar reporte",
      );
    } finally {
      setEstaCargandoReporte(false);
    }
  }

  // useEffect se usa para ejecutar la función cargarReporte una vez que el componente se monta,
  // lo que permite obtener el reporte del backend y
  // mostrarlo en la tabla cuando el usuario accede a la página.
  useEffect(() => {
    cargarReporte();
  }, []);

  const onChangeArchivo: ChangeEventHandler<HTMLInputElement> = (event) => {
    // aca validamos que el usuario haya seleccionado un archivo, y si es así, actualizamos el estado con el archivo seleccionado.
    setArchivoExcel(event.target.files?.[0] ?? null);
  };

  //   aca nos encargamos de manejar los eventos
  // 1. validamos que exista un archivo
  // 2. activamos el subiendo y limpiamos mensajes de errores y de éxito
  // 3. llamamos a la api para hacer post del pronexo y esperamos la respuesta
  // 4. si es exitosa LA SUBIDA se muestra la cantidad de registros
  // 5.  luimpiamos el formulario para que no quede el archivo como "placeholder"
  const subirArchivoYActualizarReporte: SubmitEventHandler<HTMLFormElement> = async (event) => {
    // evitamos que se recargue la pagina al enviar el form 
    event.preventDefault();
    const form = event.currentTarget;
    if (!archivoExcel) {
      setMensajeError("Debes seleccionar un archivo.");
      return;
    }
    try {
      setEstaSubiendoArchivo(true);
      setMensajeError("");
      setMensajeExito("");

      const respuestaUpload = await subirPronexo(archivoExcel);
      setMensajeExito(
        `${respuestaUpload.message}. Registros: ${respuestaUpload.cantidad_de_registros}`,
      );

      await cargarReporte();
      form.reset();
      setArchivoExcel(null);

    } catch (error) {
      setMensajeError(
        error instanceof Error ? error.message : "Error al subir archivo",
      );
    } finally {
      setEstaSubiendoArchivo(false);
    }
  };

  return (
    <main className="mb-6 p-6 text-zinc-400">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-4">Reporte Pronexo</h1>
        <form
          onSubmit={subirArchivoYActualizarReporte}
          className="flex items-center gap-3"
        >
          <input
            id="subir_pronexo"
            className="hidden"
            type="file"
            accept=".xlsx,.xls"
            onChange={onChangeArchivo}
            disabled={estaSubiendoArchivo}
          />
          <label
            htmlFor="subir_pronexo"
            className="cursor-pointer rounded-md bg-amber-50 px-4 py-2 text-sm font-medium text-black hover:bg-amber-300"
          >
            Seleccionar archivo
          </label>
          <button
            type="submit"
            disabled={estaSubiendoArchivo}
            className="cursor-pointer bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md"
          >
            {estaSubiendoArchivo ? "Subiendo..." : "Obtener reporte"}
          </button>
        </form>
      </div>

      {mensajeExito && (
        <p className="mt-3 text-sm text-green-600">{mensajeExito}</p>
      )}
      {mensajeError && (
        <p className="mt-3 text-sm text-red-600">{mensajeError}</p>
      )}

      {estaCargandoReporte ? (
        <p>Cargando reporte...</p>
      ) : (
        <table className="min-w-4xl text-sm">
          <thead>
            <tr>
              <th>Contratista</th>
              <th>Periodo</th>
              <th>Cant. Documentos</th>
            </tr>
          </thead>
          <tbody>
            {dataReporte.map((fila, index) => (
              <tr key={`${fila.contratista}-${fila.periodo}-${index}`}>
                <td>{fila.contratista}</td>
                <td>{fila.periodo}</td>
                <td>{fila.cant_de_documentos}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
