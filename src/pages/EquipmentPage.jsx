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
import EquipmentForm from "../components/forms/EquipmentForm";
import {
  clearCurrent,
  clearStatus,
  createEquipment,
  deleteEquipment,
  fetchEquipment,
  fetchEquipmentItem,
  updateEquipment,
  uploadEquipmentImage
} from "../features/equipment/equipmentSlice";
import { buildFormData, stripFileField } from "../utils/formData";
import { extractApiError } from "../utils/extractApiError";
import { hasRole } from "../utils/roleUtils";

export default function EquipmentPage() {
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
  } = useSelector((state) => state.equipment);

  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [laboratories, setLaboratories] = useState([]);
  const [relationError, setRelationError] = useState("");

  const canManage = hasRole(authUser, ["prof"]);

  useEffect(() => {
    dispatch(fetchEquipment({ page: 1, size: 10, search: "" }));
    loadLookups();
    return () => {
      dispatch(clearCurrent());
      dispatch(clearStatus());
    };
  }, [dispatch]);

  async function loadLookups() {
    try {
      const response = await entityApi.list("/laboratories", { page: 1, size: 100, search: "" });
      setLaboratories(response.data?.data?.laboratories || []);
    } catch (lookupError) {
      setRelationError(extractApiError(lookupError));
    }
  }

  function handleSearch(value) {
    setSearch(value);
    dispatch(fetchEquipment({ page: 1, size: 10, search: value }));
  }

  function handlePageChange(page) {
    dispatch(fetchEquipment({ page, size: 10, search }));
  }

  function openCreate() {
    setEditingItem(null);
    setFormOpen(true);
  }

  function openEdit(row) {
    setEditingItem(row);
    setFormOpen(true);
  }

  function openDetails(id) {
    dispatch(fetchEquipmentItem(id));
  }

  async function handleDelete(id) {
    if (!window.confirm("Supprimer cet equipement ?")) {
      return;
    }

    await dispatch(deleteEquipment(id));
    dispatch(fetchEquipment({ page: currentPage, size: 10, search }));
  }

  async function handleSubmit(values, isEdit) {
    const file = values.image;

    if (isEdit) {
      const noFileValues = stripFileField(values, "image");
      await dispatch(updateEquipment({ id: editingItem.id, payload: noFileValues }));
      if (file) {
        const imageData = buildFormData({ nom: values.nom, image: file }, "image");
        await dispatch(uploadEquipmentImage({ id: editingItem.id, payload: imageData }));
      }
    } else {
      const payload = buildFormData(values, "image");
      await dispatch(createEquipment({ payload, isFormData: true }));
    }

    setFormOpen(false);
    setEditingItem(null);
    dispatch(fetchEquipment({ page: currentPage, size: 10, search }));
    if (current?.id) {
      dispatch(fetchEquipmentItem(current.id));
    }
  }

  const columns = [
    { key: "nom", label: "Nom" },
    { key: "modele", label: "Modele" },
    {
      key: "LaboratoryId",
      label: "Laboratory",
      render: (row) => row.Laboratory?.nom || row.LaboratoryId || "-"
    }
  ];

  return (
    <div className="page-stack">
      <section className="page-toolbar">
        <div>
          <h2>Equipment</h2>
          <p className="muted">CRUD, details et laboratoire parent.</p>
        </div>
        {canManage ? (
          <button className="btn" onClick={openCreate}>
            Nouvel equipement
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
        <DetailPanel title={`Equipement: ${current.nom}`}>
          <div className="detail-grid">
            <div><strong>Modele:</strong> {current.modele || "-"}</div>
            <div><strong>Laboratory:</strong> {current.Laboratory?.nom || "-"}</div>
            <div className="form-span-2"><strong>Description:</strong> {current.description || "-"}</div>
            <div><strong>Image:</strong> {current.image ? <a href={current.image} target="_blank" rel="noreferrer">Voir</a> : "-"}</div>
          </div>
        </DetailPanel>
      ) : null}

      <Modal
        open={formOpen}
        title={editingItem ? "Modifier un equipement" : "Creer un equipement"}
        onClose={() => {
          setFormOpen(false);
          setEditingItem(null);
        }}
      >
        <EquipmentForm
          item={editingItem}
          laboratories={laboratories}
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
