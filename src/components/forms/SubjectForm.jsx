import { useEffect, useMemo, useState } from "react";
import FormField from "../common/FormField";
import { validateSubject } from "../../utils/validators";

const initialValues = {
  nom: "",
  code: "",
  description: "",
  statut: "",
  DepartmentId: "",
  LaboratoryId: "",
  image: null
};

export default function SubjectForm({
  item,
  departments = [],
  laboratories = [],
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
        code: item.code || "",
        description: item.description || "",
        statut: item.statut || "",
        DepartmentId: item.DepartmentId || item.Department?.id || "",
        LaboratoryId: item.LaboratoryId || item.Laboratory?.id || "",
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
    const nextErrors = validateSubject(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length) {
      return;
    }

    onSubmit(values, isEdit);
  }

  return (
    <form className="grid-form" onSubmit={handleSubmit}>
      <FormField label="Nom" name="nom" value={values.nom} onChange={handleChange} error={errors.nom} />
      <FormField label="Code" name="code" value={values.code} onChange={handleChange} error={errors.code} />
      <FormField
        label="Statut"
        name="statut"
        as="select"
        value={values.statut}
        onChange={handleChange}
        options={[
          { value: "requis", label: "requis" },
          { value: "optionnel", label: "optionnel" }
        ]}
        error={errors.statut}
      />
      <FormField
        label="Department"
        name="DepartmentId"
        as="select"
        value={values.DepartmentId}
        onChange={handleChange}
        options={departments.map((department) => ({ value: department.id, label: department.nom }))}
        error={errors.DepartmentId}
      />
      <FormField
        label="Laboratory"
        name="LaboratoryId"
        as="select"
        value={values.LaboratoryId}
        onChange={handleChange}
        options={laboratories.map((laboratory) => ({ value: laboratory.id, label: laboratory.nom }))}
        error={errors.LaboratoryId}
      />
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
