import { useEffect, useMemo, useState } from "react";
import FormField from "../common/FormField";
import { validateDepartment } from "../../utils/validators";

const initialValues = {
  nom: "",
  histoire: "",
  domaine: "",
  image: null
};

export default function DepartmentForm({ item, onSubmit, onCancel, saving = false }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const isEdit = useMemo(() => Boolean(item?.id), [item]);

  useEffect(() => {
    if (item) {
      setValues({
        nom: item.nom || "",
        histoire: item.histoire || "",
        domaine: item.domaine || "",
        image: null
      });
    } else {
      setValues(initialValues);
    }
    setErrors({});
  }, [item]);

  function handleChange(event) {
    const { name, value, files, type } = event.target;
    setValues((current) => ({
      ...current,
      [name]: type === "file" ? files?.[0] || null : value
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validateDepartment(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length) {
      return;
    }

    onSubmit(values, isEdit);
  }

  return (
    <form className="grid-form" onSubmit={handleSubmit}>
      <FormField label="Nom" name="nom" value={values.nom} onChange={handleChange} error={errors.nom} />
      <FormField
        label="Domaine"
        name="domaine"
        as="select"
        value={values.domaine}
        onChange={handleChange}
        options={[
          { value: "sciences", label: "sciences" },
          { value: "literature", label: "literature" },
          { value: "autre", label: "autre" }
        ]}
        error={errors.domaine}
      />
      <div className="form-span-2">
        <FormField
          label="Histoire"
          name="histoire"
          as="textarea"
          value={values.histoire}
          onChange={handleChange}
          error={errors.histoire}
        />
      </div>
      <div className="form-span-2">
        <FormField label="Image" name="image" type="file" accept="image/*" onChange={handleChange} error={errors.image} />
      </div>

      <div className="form-actions form-span-2">
        <button type="button" className="btn btn-outline" onClick={onCancel}>
          Annuler
        </button>
        <button type="submit" className="btn" disabled={saving}>
          {saving ? "Enregistrement..." : isEdit ? "Mettre a jour" : "Creer"}
        </button>
      </div>
    </form>
  );
}
