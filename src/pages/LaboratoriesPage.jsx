import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import entityApi from "../api/entityApi";
import AlertBanner from "../components/common/AlertBanner";
import DataTable from "../components/common/DataTable";
import DetailPanel from "../components/common/DetailPanel";
import Loader from "../components/common/Loader";
import Modal from "../components/common/Modal";
import Pagination from "../components/common/Pagination";
import SearchBar from "../components/common/SearchBar";
import LaboratoryForm from "../components/forms/LaboratoryForm";
import {
  clearCurrent,
  clearStatus,
  createLaboratory,
  deleteLaboratory,
  fetchLaboratories,
  fetchLaboratory,
  updateLaboratory,
  uploadLaboratoryImage
} from "../features/laboratories/laboratoriesSlice";
import { buildFormData, stripFileField } from "../utils/formData";
import { extractApiError } from "../utils/extractApiError";
import { hasRole } from "../utils/roleUtils";

export default function LaboratoriesPage() {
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
  } = useSelector((state) => state.laboratories);

  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [relatedSubjects, setRelatedSubjects] = useState([]);
  const [relatedEquipment, setRelatedEquipment] = useState([]);
  const [relationError, setRelationError] = useState("");

  const canManage = hasRole(authUser, ["admin", "prof"]);

  useEffect(() => {
    dispatch(fetchLaboratories({ page: 1, size: 10, search: "" }));
    loadLookups();
    return () => {
      dispatch(clearCurrent());
      dispatch(clearStatus());
    };
  }, [dispatch]);

  async function loadLookups() {
    try {
      const response = await entityApi.list("/departments", { page: 1, size: 100, search: "" });
      setDepartments(response.data?.data?.departments || []);
    } catch (lookupError) {
      setRelationError(extractApiError(lookupError));
    }
  }

  function handleSearch(value) {
    setSearch(value);
    dispatch(fetchLaboratories({ page: 1, size: 10, search: value }));
  }

  function handlePageChange(page) {
    dispatch(fetchLaboratories({ page, size: 10, search }));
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
    setRelatedSubjects([]);
    setRelatedEquipment([]);
    dispatch(fetchLaboratory(id));

    try {
      const [subjectsResponse, equipmentResponse] = await Promise.all([
        entityApi.getRelated("/laboratories", id, "subjects"),
        entityApi.getRelated("/laboratories", id, "equipment")
      ]);

      setRelatedSubjects(subjectsResponse.data?.data || []);
      setRelatedEquipment(equipmentResponse.data?.data || []);
    } catch (detailError) {
      setRelationError(extractApiError(detailError));
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Supprimer ce laboratoire ?")) {
      return;
    }

    await dispatch(deleteLaboratory(id));
    dispatch(fetchLaboratories({ page: currentPage, size: 10, search }));
  }

  async function handleSubmit(values, isEdit) {
    const file = values.image;

    if (isEdit) {
      const noFileValues = stripFileField(values, "image");
      await dispatch(updateLaboratory({ id: editingItem.id, payload: noFileValues }));
      if (file) {
        const imageData = buildFormData({ nom: values.nom, image: file }, "image");
        await dispatch(uploadLaboratoryImage({ id: editingItem.id, payload: imageData }));
      }
    } else {
      const payload = buildFormData(values, "image");
      await dispatch(createLaboratory({ payload, isFormData: true }));
    }

    setFormOpen(false);
    setEditingItem(null);
    dispatch(fetchLaboratories({ page: currentPage, size: 10, search }));
    if (current?.id) {
      openDetails(current.id);
    }
  }

  const columns = [
    { key: "nom", label: "Nom" },
    { key: "salle", label: "Salle" },
    {
      key: "DepartmentId",
      label: "Department",
      render: (row) => row.Department?.nom || row.DepartmentId || "-"
    }
  ];

  return (
    <div className="page-stack">
      <section className="page-toolbar">
        <div>
          <h2>Laboratories</h2>
          <p className="muted">CRUD, matieres et equipements du laboratoire.</p>
        </div>
        {canManage ? (
          <button className="btn" onClick={openCreate}>
            Nouveau laboratoire
          </button>
        ) : null}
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
            {canManage ? (
              <>
                <button className="btn btn-sm" onClick={() => openEdit(row)}>
                  Modifier
                </button>
                <button className="btn btn-sm btn-danger" onClick={() => handleDelete(row.id)}>
                  Supprimer
                </button>
              </>
            ) : null}
          </>
        )}
      />

      <Pagination page={currentPage} totalPages={totalPages} onChange={handlePageChange} />
      <p className="muted">Total: {total}</p>

      {current ? (
        <DetailPanel title={`Laboratoire: ${current.nom}`}>
          <div className="detail-grid">
            <div><strong>Salle:</strong> {current.salle || "-"}</div>
            <div><strong>Department:</strong> {current.Department?.nom || "-"}</div>
            <div className="form-span-2"><strong>Information:</strong> {current.information || "-"}</div>
            <div className="form-span-2"><strong>Matieres:</strong> {relatedSubjects.map((subject) => subject.nom).join(", ") || "-"}</div>
            <div className="form-span-2"><strong>Equipements:</strong> {relatedEquipment.map((item) => item.nom).join(", ") || "-"}</div>
          </div>
        </DetailPanel>
      ) : null}

      <Modal
        open={formOpen}
        title={editingItem ? "Modifier un laboratoire" : "Creer un laboratoire"}
        onClose={() => {
          setFormOpen(false);
          setEditingItem(null);
        }}
      >
        <LaboratoryForm
          item={editingItem}
          departments={departments}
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
