import { useEffect, useMemo, useState } from "react";
import FormField from "../common/FormField";
import { validateEquipment } from "../../utils/validators";

const initialValues = {
  nom: "",
  modele: "",
  description: "",
  LaboratoryId: "",
  image: null
};

export default function EquipmentForm({
  item,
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
        modele: item.modele || "",
        description: item.description || "",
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
    const nextErrors = validateEquipment(values);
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
        label="Modele"
        name="modele"
        as="select"
        value={values.modele}
        onChange={handleChange}
        options={[
          { value: "nouveau", label: "nouveau" },
          { value: "ancien", label: "ancien" },
          { value: "refait", label: "refait" }
        ]}
        error={errors.modele}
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
