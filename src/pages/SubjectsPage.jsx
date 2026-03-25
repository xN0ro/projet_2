import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import entityApi from "../api/entityApi";
import AlertBanner from "../components/common/AlertBanner";
import DataTable from "../components/common/DataTable";
import DetailPanel from "../components/common/DetailPanel";
import Loader from "../components/common/Loader";
import Modal from "../components/common/Modal";
import Pagination from "../components/common/Pagination";
import RelationPicker from "../components/common/RelationPicker";
import SearchBar from "../components/common/SearchBar";
import SubjectForm from "../components/forms/SubjectForm";
import {
  clearCurrent,
  clearStatus,
  createSubject,
  deleteSubject,
  fetchSubject,
  fetchSubjects,
  updateSubject,
  uploadSubjectImage
} from "../features/subjects/subjectsSlice";
import { buildFormData, stripFileField } from "../utils/formData";
import { extractApiError } from "../utils/extractApiError";
import { isAdmin } from "../utils/roleUtils";

export default function SubjectsPage() {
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
  } = useSelector((state) => state.subjects);

  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [laboratories, setLaboratories] = useState([]);
  const [users, setUsers] = useState([]);
  const [assignOpen, setAssignOpen] = useState(false);
  const [assignSubjectId, setAssignSubjectId] = useState(null);
  const [selectedUserIds, setSelectedUserIds] = useState([]);
  const [relationError, setRelationError] = useState("");
  const [savingRelation, setSavingRelation] = useState(false);

  const admin = isAdmin(authUser);

  useEffect(() => {
    dispatch(fetchSubjects({ page: 1, size: 10, search: "" }));
    loadLookups();
    return () => {
      dispatch(clearCurrent());
      dispatch(clearStatus());
    };
  }, [dispatch]);

  async function loadLookups() {
    try {
      const [departmentsResponse, laboratoriesResponse, usersResponse] = await Promise.all([
        entityApi.list("/departments", { page: 1, size: 100, search: "" }),
        entityApi.list("/laboratories", { page: 1, size: 100, search: "" }),
        entityApi.list("/users", { page: 1, size: 100, search: "" })
      ]);

      setDepartments(departmentsResponse.data?.data?.departments || []);
      setLaboratories(laboratoriesResponse.data?.data?.laboratories || []);
      setUsers(usersResponse.data?.data?.users || []);
    } catch (lookupError) {
      setRelationError(extractApiError(lookupError));
    }
  }

  function handleSearch(value) {
    setSearch(value);
    dispatch(fetchSubjects({ page: 1, size: 10, search: value }));
  }

  function handlePageChange(page) {
    dispatch(fetchSubjects({ page, size: 10, search }));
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
    dispatch(fetchSubject(id));
  }

  async function handleDelete(id) {
    if (!window.confirm("Supprimer cette matiere ?")) {
      return;
    }

    await dispatch(deleteSubject(id));
    dispatch(fetchSubjects({ page: currentPage, size: 10, search }));
  }

  async function handleSubmit(values, isEdit) {
    const file = values.image;

    if (isEdit) {
      const noFileValues = stripFileField(values, "image");
      await dispatch(updateSubject({ id: editingItem.id, payload: noFileValues }));
      if (file) {
        const imageData = buildFormData({ nom: values.nom, image: file }, "image");
        await dispatch(uploadSubjectImage({ id: editingItem.id, payload: imageData }));
      }
    } else {
      const payload = buildFormData(values, "image");
      await dispatch(createSubject({ payload, isFormData: true }));
    }

    setFormOpen(false);
    setEditingItem(null);
    dispatch(fetchSubjects({ page: currentPage, size: 10, search }));
    if (current?.id) {
      dispatch(fetchSubject(current.id));
    }
  }

  async function openAssignUsers(subjectId) {
    setAssignOpen(true);
    setAssignSubjectId(subjectId);
    setRelationError("");

    try {
      const response = await entityApi.getById("/subjects", subjectId);
      const subject = response.data?.data;
      setSelectedUserIds((subject?.Users || []).map((user) => user.id));
    } catch (assignError) {
      setRelationError(extractApiError(assignError));
    }
  }

  function toggleUser(id) {
    setSelectedUserIds((currentIds) =>
      currentIds.includes(id)
        ? currentIds.filter((item) => item !== id)
        : [...currentIds, id]
    );
  }

  async function saveAssignedUsers() {
    setSavingRelation(true);
    setRelationError("");

    try {
      await entityApi.assign("/subjects", assignSubjectId, "users", selectedUserIds);
      setAssignOpen(false);
      dispatch(fetchSubject(assignSubjectId));
    } catch (assignError) {
      setRelationError(extractApiError(assignError));
    } finally {
      setSavingRelation(false);
    }
  }

  const columns = [
    { key: "nom", label: "Nom" },
    { key: "code", label: "Code" },
    { key: "statut", label: "Statut" },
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
          <h2>Subjects</h2>
          <p className="muted">CRUD, relations, department et laboratory.</p>
        </div>
        <button className="btn" onClick={openCreate}>
          Nouvelle matiere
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
            {admin ? (
              <>
                <button className="btn btn-sm btn-danger" onClick={() => handleDelete(row.id)}>
                  Supprimer
                </button>
                <button className="btn btn-sm btn-outline" onClick={() => openAssignUsers(row.id)}>
                  Assigner users
                </button>
              </>
            ) : null}
          </>
        )}
      />

      <Pagination page={currentPage} totalPages={totalPages} onChange={handlePageChange} />
      <p className="muted">Total: {total}</p>

      {current ? (
        <DetailPanel title={`Matiere: ${current.nom}`}>
          <div className="detail-grid">
            <div><strong>Code:</strong> {current.code}</div>
            <div><strong>Statut:</strong> {current.statut || "-"}</div>
            <div><strong>Department:</strong> {current.Department?.nom || "-"}</div>
            <div><strong>Laboratory:</strong> {current.Laboratory?.nom || "-"}</div>
            <div className="form-span-2"><strong>Description:</strong> {current.description || "-"}</div>
            <div className="form-span-2"><strong>Users:</strong> {(current.Users || []).map((user) => `${user.prenom} ${user.nom}`).join(", ") || "-"}</div>
          </div>
        </DetailPanel>
      ) : null}

      <Modal
        open={formOpen}
        title={editingItem ? "Modifier une matiere" : "Creer une matiere"}
        onClose={() => {
          setFormOpen(false);
          setEditingItem(null);
        }}
      >
        <SubjectForm
          item={editingItem}
          departments={departments}
          laboratories={laboratories}
          onSubmit={handleSubmit}
          onCancel={() => {
            setFormOpen(false);
            setEditingItem(null);
          }}
          saving={loading}
        />
      </Modal>

      <RelationPicker
        open={assignOpen}
        title="Assigner des utilisateurs"
        items={users.map((user) => ({ ...user, nom: `${user.prenom} ${user.nom}` }))}
        selectedIds={selectedUserIds}
        onToggle={toggleUser}
        onSave={saveAssignedUsers}
        onClose={() => setAssignOpen(false)}
        saving={savingRelation}
      />
    </div>
  );
}
