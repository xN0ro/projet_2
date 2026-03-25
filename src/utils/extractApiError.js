export function extractApiError(error) {
  const response = error?.response?.data;

  if (Array.isArray(response?.errors)) {
    return response.errors.map((item) => item.msg).join(" | ");
  }

  if (response?.message) {
    return response.message;
  }

  return error?.message || "Une erreur est survenue.";
}
