"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const schema = z.object({
  name: z.string().min(1, "El nombre es obligatorio."),
  email: z.email("Email inválido."),
  amount: z.coerce.number().gt(0, "Debe ser mayor a 0."),
  date: z.string().min(1, "La fecha es obligatoria."),
  file: z
    .any()
    .refine((f) => f?.length > 0, "Debes seleccionar un archivo.")
    .refine(
      (f) => {
        const name = f?.[0]?.name?.toLowerCase() ?? "";
        return name.endsWith(".xlsx") || name.endsWith(".xls");
      },
      "Solo .xlsx o .xls"
    ),
});

type Inputs = z.infer<typeof schema>;
type FormStatus = "idle" | "submitting" | "success" | "error";

export default function Page() {
  const [status, setStatus] = useState<FormStatus>("idle");
  const [message, setMessage] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Inputs>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (values: Inputs) => {
    setStatus("submitting");
    setMessage("");

    try {
      const form = new FormData();
      form.append("name", values.name);
      form.append("email", values.email);
      form.append("amount", String(values.amount));
      form.append("date", values.date);
      form.append("file", values.file[0]);

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/uploads/pronexo`, {
        method: "POST",
        body: form,
      });
      if (!res.ok) throw new Error("No se pudo enviar.");

      setStatus("success");
      setMessage("Enviado correctamente.");
      reset();
    } catch (e) {
      setStatus("error");
      setMessage(e instanceof Error ? e.message : "Error inesperado.");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} style={{ display: "grid", gap: 8, maxWidth: 420 }}>
      <input placeholder="Nombre" {...register("name")} />
      {errors.name && <small>{errors.name.message}</small>}

      <input type="email" placeholder="Email" {...register("email")} />
      {errors.email && <small>{errors.email.message}</small>}

      <input type="number" step="1" placeholder="Monto" {...register("amount")} />
      {errors.amount && <small>{errors.amount.message}</small>}

      <input type="date" {...register("date")} />
      {errors.date && <small>{errors.date.message}</small>}

      <input type="file" accept=".xlsx,.xls" {...register("file")} />
      {errors.file && <small>{errors.file.message as string}</small>}

      <button disabled={status === "submitting"}>
        {status === "submitting" ? "Enviando..." : "Enviar"}
      </button>

      {status === "success" && <p>{message}</p>}
      {status === "error" && <p>{message}</p>}
    </form>
  );
}
