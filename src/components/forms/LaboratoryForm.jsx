import { useEffect, useMemo, useState } from "react";
import FormField from "../common/FormField";
import { validateLaboratory } from "../../utils/validators";

const initialValues = {
  nom: "",
  salle: "",
  information: "",
  DepartmentId: "",
  image: null
};

export default function LaboratoryForm({
  item,
  departments = [],
  onSubmit,
  onCancel,
  saving = false
}) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const isEdit = useMemo(() => Boolean(item?.id), [item]);

  useEffect(() => {
    if (item) {
      setValues({
        nom: item.nom || "",
        salle: item.salle || "",
        information: item.information || "",
        DepartmentId: item.DepartmentId || item.Department?.id || "",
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
    const nextErrors = validateLaboratory(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length) {
      return;
    }

    onSubmit(values, isEdit);
  }

  return (
    <form className="grid-form" onSubmit={handleSubmit}>
      <FormField label="Nom" name="nom" value={values.nom} onChange={handleChange} error={errors.nom} />
      <FormField label="Salle" name="salle" value={values.salle} onChange={handleChange} error={errors.salle} />
      <FormField
        label="Department"
        name="DepartmentId"
        as="select"
        value={values.DepartmentId}
        onChange={handleChange}
        options={departments.map((department) => ({ value: department.id, label: department.nom }))}
        error={errors.DepartmentId}
      />
      <div className="form-span-2">
        <FormField
          label="Information"
          name="information"
          as="textarea"
          value={values.information}
          onChange={handleChange}
          error={errors.information}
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
