import { useEffect, useMemo, useState } from "react";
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
import UserForm from "../components/forms/UserForm";
import {
  clearCurrent,
  clearStatus,
  createUser,
  deleteUser,
  fetchUser,
  fetchUsers,
  updateUser,
  uploadUserPhoto
} from "../features/users/usersSlice";
import { refreshCurrentUser } from "../features/auth/authSlice";
import { buildFormData, stripFileField } from "../utils/formData";
import { extractApiError } from "../utils/extractApiError";
import { isAdmin } from "../utils/roleUtils";

export default function UsersPage() {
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
  } = useSelector((state) => state.users);

  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [assignModal, setAssignModal] = useState({ open: false, type: "", userId: null });
  const [relationItems, setRelationItems] = useState([]);
  const [selectedRelationIds, setSelectedRelationIds] = useState([]);
  const [savingRelation, setSavingRelation] = useState(false);
  const [relationError, setRelationError] = useState("");
  const [departments, setDepartments] = useState([]);
  const [roles, setRoles] = useState([]);
  const [subjects, setSubjects] = useState([]);

  const admin = useMemo(() => isAdmin(authUser), [authUser]);

  useEffect(() => {
    dispatch(fetchUsers({ page: 1, size: 10, search: "" }));
    loadLookups();
    return () => {
      dispatch(clearCurrent());
      dispatch(clearStatus());
    };
  }, [dispatch]);

  async function loadLookups() {
    try {
      const [departmentsResponse, rolesResponse, subjectsResponse] = await Promise.all([
        entityApi.list("/departments", { page: 1, size: 100, search: "" }),
        entityApi.list("/roles"),
        entityApi.list("/subjects", { page: 1, size: 100, search: "" })
      ]);

      setDepartments(departmentsResponse.data?.data?.departments || []);
      setRoles(rolesResponse.data?.data || []);
      setSubjects(subjectsResponse.data?.data?.subjects || []);
    } catch (lookupError) {
      setRelationError(extractApiError(lookupError));
    }
  }

  function handleSearch(value) {
    setSearch(value);
    dispatch(fetchUsers({ page: 1, size: 10, search: value }));
  }

  function handlePageChange(page) {
    dispatch(fetchUsers({ page, size: 10, search }));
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
    dispatch(fetchUser(id));
  }

  async function handleDelete(id) {
    if (!window.confirm("Supprimer cet utilisateur ?")) {
      return;
    }

    await dispatch(deleteUser(id));
    dispatch(fetchUsers({ page: currentPage, size: 10, search }));
  }

  async function handleSubmit(values, isEdit) {
    const file = values.photo;
    const noFileValues = stripFileField(values, "photo");

    if (isEdit) {
      if (!noFileValues.mot_de_passe) {
        delete noFileValues.mot_de_passe;
      }

      await dispatch(updateUser({ id: editingItem.id, payload: noFileValues }));
      if (file) {
        const photoData = buildFormData({ nom: values.nom, photo: file }, "photo");
        await dispatch(uploadUserPhoto({ id: editingItem.id, payload: photoData }));
      }
    } else {
      const payload = buildFormData(values, "photo");
      await dispatch(createUser({ payload, isFormData: true }));
    }

    setFormOpen(false);
    setEditingItem(null);
    dispatch(fetchUsers({ page: currentPage, size: 10, search }));
    if (current?.id) {
      dispatch(fetchUser(current.id));
    }
    if (authUser?.id === editingItem?.id) {
      dispatch(refreshCurrentUser());
    }
  }

  async function openAssign(type, userId) {
    setAssignModal({ open: true, type, userId });
    setRelationError("");
    try {
      const userResponse = await entityApi.getById("/users", userId);
      const user = userResponse.data?.data;
      setSelectedRelationIds(
        type === "roles"
          ? (user?.Roles || []).map((item) => item.id)
          : (user?.Subjects || []).map((item) => item.id)
      );
      setRelationItems(type === "roles" ? roles : subjects);
    } catch (assignError) {
      setRelationError(extractApiError(assignError));
    }
  }

  function toggleRelation(id) {
    setSelectedRelationIds((currentIds) =>
      currentIds.includes(id)
        ? currentIds.filter((item) => item !== id)
        : [...currentIds, id]
    );
  }

  async function saveRelation() {
    setSavingRelation(true);
    setRelationError("");
    try {
      await entityApi.assign(
        "/users",
        assignModal.userId,
        assignModal.type,
        selectedRelationIds
      );
      setAssignModal({ open: false, type: "", userId: null });
      dispatch(fetchUser(assignModal.userId));
      dispatch(fetchUsers({ page: currentPage, size: 10, search }));
      if (String(authUser?.id) === String(assignModal.userId)) {
        dispatch(refreshCurrentUser());
      }
    } catch (assignError) {
      setRelationError(extractApiError(assignError));
    } finally {
      setSavingRelation(false);
    }
  }

  const columns = [
    { key: "nom", label: "Nom" },
    { key: "prenom", label: "Prenom" },
    { key: "email", label: "Email" },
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
          <h2>Users</h2>
          <p className="muted">Liste paginee, recherche, CRUD, details et relations.</p>
        </div>
        <button className="btn" onClick={openCreate}>
          Nouvel utilisateur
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
            {admin ? (
              <>
                <button className="btn btn-sm btn-outline" onClick={() => openAssign("roles", row.id)}>
                  Roles
                </button>
                <button className="btn btn-sm btn-outline" onClick={() => openAssign("subjects", row.id)}>
                  Matieres
                </button>
              </>
            ) : null}
          </>
        )}
      />

      <Pagination page={currentPage} totalPages={totalPages} onChange={handlePageChange} />

      <p className="muted">Total: {total}</p>

      {current ? (
        <DetailPanel title={`Details de ${current.prenom} ${current.nom}`}>
          <div className="detail-grid">
            <div>
              <strong>Email:</strong> {current.email}
            </div>
            <div>
              <strong>Department:</strong> {current.Department?.nom || "-"}
            </div>
            <div>
              <strong>Naissance:</strong> {current.naissance || "-"}
            </div>
            <div>
              <strong>Conduite:</strong> {current.conduite || "-"}
            </div>
            <div className="form-span-2">
              <strong>Biographie:</strong> {current.biographie || "-"}
            </div>
            <div className="form-span-2">
              <strong>Roles:</strong> {(current.Roles || []).map((role) => role.titre).join(", ") || "-"}
            </div>
            <div className="form-span-2">
              <strong>Matieres:</strong> {(current.Subjects || []).map((subject) => subject.nom).join(", ") || "-"}
            </div>
          </div>
        </DetailPanel>
      ) : null}

      <Modal
        open={formOpen}
        title={editingItem ? "Modifier un utilisateur" : "Creer un utilisateur"}
        onClose={() => {
          setFormOpen(false);
          setEditingItem(null);
        }}
      >
        <UserForm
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

      <RelationPicker
        open={assignModal.open}
        title={assignModal.type === "roles" ? "Assigner des roles" : "Assigner des matieres"}
        items={relationItems}
        selectedIds={selectedRelationIds}
        onToggle={toggleRelation}
        onSave={saveRelation}
        onClose={() => setAssignModal({ open: false, type: "", userId: null })}
        saving={savingRelation}
      />
    </div>
  );
}
