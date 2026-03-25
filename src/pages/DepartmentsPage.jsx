import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import entityApi from "../api/entityApi";
import AlertBanner from "../components/common/AlertBanner";
import DataTable from "../components/common/DataTable";
import DetailPanel from "../components/common/DetailPanel";
import Loader from "../components/common/Loader";
import Modal from "../components/common/Modal";
import Pagination from "../components/common/Pagination";
import SearchBar from "../components/common/SearchBar";
import DepartmentForm from "../components/forms/DepartmentForm";
import {
  clearCurrent,
  clearStatus,
  createDepartment,
  deleteDepartment,
  fetchDepartment,
  fetchDepartments,
  updateDepartment,
  uploadDepartmentImage
} from "../features/departments/departmentsSlice";
import { buildFormData, stripFileField } from "../utils/formData";
import { extractApiError } from "../utils/extractApiError";
import { isAdmin } from "../utils/roleUtils";

export default function DepartmentsPage() {
  const dispatch = useDispatch();
  const authUser = useSelector((state) => state.auth.user);
  const {
    items,
    current,
    total,
    currentPage,
    totalPages,
    loading,
    error,
    success
  } = useSelector((state) => state.departments);

  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [relatedUsers, setRelatedUsers] = useState([]);
  const [relatedSubjects, setRelatedSubjects] = useState([]);
  const [relationError, setRelationError] = useState("");

  const admin = useMemo(() => isAdmin(authUser), [authUser]);

  useEffect(() => {
    dispatch(fetchDepartments({ page: 1, size: 10, search: "" }));
    return () => {
      dispatch(clearCurrent());
      dispatch(clearStatus());
    };
  }, [dispatch]);

  function handleSearch(value) {
    setSearch(value);
    dispatch(fetchDepartments({ page: 1, size: 10, search: value }));
  }

  function handlePageChange(page) {
    dispatch(fetchDepartments({ page, size: 10, search }));
  }

  function openCreate() {
    setEditingItem(null);
    setFormOpen(true);
  }

  function openEdit(row) {
    setEditingItem(row);
    setFormOpen(true);
  }

  async function openDetails(id) {
    setRelationError("");
    setRelatedUsers([]);
    setRelatedSubjects([]);
    dispatch(fetchDepartment(id));

    if (!admin) {
      return;
    }

    try {
      const [usersResponse, subjectsResponse] = await Promise.all([
        entityApi.getRelated("/departments", id, "users"),
        entityApi.getRelated("/departments", id, "subjects")
      ]);

      setRelatedUsers(usersResponse.data?.data || []);
      setRelatedSubjects(subjectsResponse.data?.data || []);
    } catch (detailError) {
      setRelationError(extractApiError(detailError));
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Supprimer ce departement ?")) {
      return;
    }

    await dispatch(deleteDepartment(id));
    dispatch(fetchDepartments({ page: currentPage, size: 10, search }));
  }

  async function handleSubmit(values, isEdit) {
    const file = values.image;

    if (isEdit) {
      const noFileValues = stripFileField(values, "image");
      await dispatch(updateDepartment({ id: editingItem.id, payload: noFileValues }));
      if (file) {
        const imageData = buildFormData({ nom: values.nom, image: file }, "image");
        await dispatch(uploadDepartmentImage({ id: editingItem.id, payload: imageData }));
      }
    } else {
      const payload = buildFormData(values, "image");
      await dispatch(createDepartment({ payload, isFormData: true }));
    }

    setFormOpen(false);
    setEditingItem(null);
    dispatch(fetchDepartments({ page: currentPage, size: 10, search }));
    if (current?.id) {
      openDetails(current.id);
    }
  }

  const columns = [
    { key: "nom", label: "Nom" },
    { key: "domaine", label: "Domaine" },
    {
      key: "image",
      label: "Image",
      render: (row) =>
        row.image ? <a href={row.image} target="_blank" rel="noreferrer">Voir</a> : "-"
    }
  ];

  return (
    <div className="page-stack">
      <section className="page-toolbar">
        <div>
          <h2>Departments</h2>
          <p className="muted">CRUD, details, utilisateurs et matieres du departement.</p>
        </div>
        <button className="btn" onClick={openCreate}>
          Nouveau departement
        </button>
      </section>

      <AlertBanner type="error" message={error || relationError} onClose={() => {
        dispatch(clearStatus());
        setRelationError("");
      }} />
      <AlertBanner type="success" message={success} onClose={() => dispatch(clearStatus())} />

      <SearchBar defaultValue={search} onSearch={handleSearch} placeholder="Rechercher par nom..." />

      {loading ? <Loader /> : null}

      <DataTable
        columns={columns}
        rows={items}
        renderActions={(row) => (
          <>
            <button className="btn btn-sm btn-outline" onClick={() => openDetails(row.id)}>
              Details
            </button>
            <button className="btn btn-sm" onClick={() => openEdit(row)}>
              Modifier
            </button>
            <button className="btn btn-sm btn-danger" onClick={() => handleDelete(row.id)}>
              Supprimer
            </button>
            {!admin ? <span className="chip">nested admin</span> : null}
          </>
        )}
      />

      <Pagination page={currentPage} totalPages={totalPages} onChange={handlePageChange} />
      <p className="muted">Total: {total}</p>

      {current ? (
        <DetailPanel title={`Departement: ${current.nom}`}>
          <div className="detail-grid">
            <div><strong>Domaine:</strong> {current.domaine || "-"}</div>
            <div><strong>Image:</strong> {current.image ? <a href={current.image} target="_blank" rel="noreferrer">Voir</a> : "-"}</div>
            <div className="form-span-2"><strong>Histoire:</strong> {current.histoire || "-"}</div>
            <div className="form-span-2">
              <strong>Utilisateurs:</strong>{" "}
              {admin ? relatedUsers.map((user) => `${user.prenom} ${user.nom}`).join(", ") || "-" : "visible pour admin seulement"}
            </div>
            <div className="form-span-2">
              <strong>Matieres:</strong>{" "}
              {admin ? relatedSubjects.map((subject) => subject.nom).join(", ") || "-" : "visible pour admin seulement"}
            </div>
          </div>
        </DetailPanel>
      ) : null}

      <Modal
        open={formOpen}
        title={editingItem ? "Modifier un departement" : "Creer un departement"}
        onClose={() => {
          setFormOpen(false);
          setEditingItem(null);
        }}
      >
        <DepartmentForm
          item={editingItem}
          onSubmit={handleSubmit}
          onCancel={() => {
            setFormOpen(false);
            setEditingItem(null);
          }}
          saving={loading}
        />
      </Modal>
    </div>
  );
}
