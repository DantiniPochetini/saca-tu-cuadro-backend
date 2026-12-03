import axios from "axios";

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8080/api";

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: {
    "Content-Type": "application/json",
  },
});

function firstMessage(value) {
  if (!value) return null;
  if (typeof value === "string") return value;
  if (Array.isArray(value)) {
    return value.map(firstMessage).filter(Boolean).join(". ");
  }
  if (typeof value === "object") {
    return (
      value.message ||
      value.mensaje ||
      value.error ||
      value.detail ||
      value.description ||
      firstMessage(value.errors)
    );
  }
  return null;
}

export function getApiError(error) {
  const status = error?.response?.status;
  const data = error?.response?.data;

  if (!error?.response) {
    return {
      status: 0,
      message:
        "No pudimos conectar con el servidor. Verifica que el backend esté corriendo en http://localhost:8080.",
    };
  }

  const backendMessage =
    firstMessage(data) ||
    firstMessage(data?.error) ||
    firstMessage(data?.message) ||
    firstMessage(data?.mensaje);

  if (backendMessage) {
    return { status, message: backendMessage };
  }

  if (status === 400) {
    return {
      status,
      message: "La solicitud no es válida. Revisa los datos e inténtalo de nuevo.",
    };
  }

  if (status === 404) {
    return {
      status,
      message: "No encontramos la información solicitada. Puede que ya no exista.",
    };
  }

  if (status === 401 || status === 403) {
    return {
      status,
      message: "No tienes permiso para realizar esta acción.",
    };
  }

  if (status >= 500) {
    return {
      status,
      message: "El servidor tuvo un problema. Inténtalo nuevamente en unos segundos.",
    };
  }

  return {
    status,
    message: error?.message || "Ocurrió un error inesperado.",
  };
}

export default client;
