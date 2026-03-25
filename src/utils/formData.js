export function buildFormData(values, fileField) {
  const formData = new FormData();

  Object.entries(values).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") {
      return;
    }

    if (key === fileField && value instanceof File) {
      formData.append(key, value);
      return;
    }

    formData.append(key, value);
  });

  return formData;
}

export function stripFileField(values, fileField) {
  const result = { ...values };
  delete result[fileField];
  return result;
}
