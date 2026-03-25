import { useEffect, useState } from "react";
import FormField from "../common/FormField";
import { validateRole } from "../../utils/validators";

const initialValues = {
  titre: "",
  description: ""
};

export default function RoleForm({ item, onSubmit, onCancel, saving = false }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (item) {
      setValues({
        titre: item.titre || "",
        description: item.description || ""
      });
    } else {
      setValues(initialValues);
    }
    setErrors({});
  }, [item]);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validateRole(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length) {
      return;
    }

    onSubmit(values);
  }

  return (
    <form className="grid-form" onSubmit={handleSubmit}>
      <FormField label="Titre" name="titre" value={values.titre} onChange={handleChange} error={errors.titre} />
      <div className="form-span-2">
        <FormField
          label="Description"
          name="description"
          as="textarea"
          value={values.description}
          onChange={handleChange}
          error={errors.description}
        />
      </div>

      <div className="form-actions form-span-2">
        <button type="button" className="btn btn-outline" onClick={onCancel}>
          Annuler
        </button>
        <button type="submit" className="btn" disabled={saving}>
          {saving ? "Enregistrement..." : "Creer"}
        </button>
      </div>
    </form>
  );
}
