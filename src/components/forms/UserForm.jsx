import { useEffect, useMemo, useState } from "react";
import FormField from "../common/FormField";
import { validateUser } from "../../utils/validators";

const initialValues = {
  nom: "",
  prenom: "",
  email: "",
  mot_de_passe: "",
  naissance: "",
  biographie: "",
  conduite: "",
  DepartmentId: "",
  photo: null
};

export default function UserForm({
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
        prenom: item.prenom || "",
        email: item.email || "",
        mot_de_passe: "",
        naissance: item.naissance || "",
        biographie: item.biographie || "",
        conduite: item.conduite || "",
        DepartmentId: item.DepartmentId || item.Department?.id || "",
        photo: null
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
    const nextErrors = validateUser(values, isEdit);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length) {
      return;
    }

    onSubmit(values, isEdit);
  }

  return (
    <form className="grid-form" onSubmit={handleSubmit}>
      <FormField label="Nom" name="nom" value={values.nom} onChange={handleChange} error={errors.nom} />
      <FormField label="Prenom" name="prenom" value={values.prenom} onChange={handleChange} error={errors.prenom} />
      <FormField label="Email" name="email" type="email" value={values.email} onChange={handleChange} error={errors.email} />
      <FormField
        label={isEdit ? "Mot de passe (laisser vide pour ne pas changer)" : "Mot de passe"}
        name="mot_de_passe"
        type="password"
        value={values.mot_de_passe}
        onChange={handleChange}
        error={errors.mot_de_passe}
      />
      <FormField label="Naissance" name="naissance" type="date" value={values.naissance} onChange={handleChange} error={errors.naissance} />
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
        label="Conduite"
        name="conduite"
        as="select"
        value={values.conduite}
        onChange={handleChange}
        options={[
          { value: "excellente", label: "excellente" },
          { value: "bonne", label: "bonne" },
          { value: "passable", label: "passable" }
        ]}
        error={errors.conduite}
      />
      <div className="form-span-2">
        <FormField
          label="Biographie"
          name="biographie"
          as="textarea"
          value={values.biographie}
          onChange={handleChange}
          error={errors.biographie}
        />
      </div>
      <div className="form-span-2">
        <FormField
          label="Photo"
          name="photo"
          type="file"
          accept="image/*"
          onChange={handleChange}
          error={errors.photo}
        />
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
