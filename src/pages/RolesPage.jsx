import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import entityApi from "../api/entityApi";
import AlertBanner from "../components/common/AlertBanner";
import DataTable from "../components/common/DataTable";
import DetailPanel from "../components/common/DetailPanel";
import Loader from "../components/common/Loader";
import Modal from "../components/common/Modal";
import RoleForm from "../components/forms/RoleForm";
import {
  clearCurrent,
  clearStatus,
  createRole,
  deleteRole,
  fetchRole,
  fetchRoles
} from "../features/roles/rolesSlice";
import { extractApiError } from "../utils/extractApiError";

export default function RolesPage() {
  const dispatch = useDispatch();
  const { items, current, loading, error, success } = useSelector((state) => state.roles);

  const [formOpen, setFormOpen] = useState(false);
  const [roleUsers, setRoleUsers] = useState([]);
  const [relationError, setRelationError] = useState("");

  useEffect(() => {
    dispatch(fetchRoles());
    return () => {
      dispatch(clearCurrent());
      dispatch(clearStatus());
    };
  }, [dispatch]);

  function openCreate() {
    setFormOpen(true);
  }

  async function openDetails(id) {
    setRelationError("");
    setRoleUsers([]);
    dispatch(fetchRole(id));

    try {
      const response = await entityApi.getRelated("/roles", id, "users");
      setRoleUsers(response.data?.data || []);
    } catch (detailError) {
      setRelationError(extractApiError(detailError));
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Supprimer ce role ?")) {
      return;
    }

    await dispatch(deleteRole(id));
    dispatch(fetchRoles());
  }

  async function handleSubmit(values) {
    await dispatch(createRole({ payload: values }));
    setFormOpen(false);
    dispatch(fetchRoles());
  }

  const columns = [
    { key: "titre", label: "Titre" },
    { key: "description", label: "Description" }
  ];

  return (
    <div className="page-stack">
      <section className="page-toolbar">
        <div>
          <h2>Roles</h2>
          <p className="muted">Le backend ne fournit pas de route PUT pour les roles.</p>
        </div>
        <button className="btn" onClick={openCreate}>
          Nouveau role
        </button>
      </section>

      <AlertBanner type="error" message={error || relationError} onClose={() => {
        dispatch(clearStatus());
        setRelationError("");
      }} />
      <AlertBanner type="success" message={success} onClose={() => dispatch(clearStatus())} />

      {loading ? <Loader /> : null}

      <DataTable
        columns={columns}
        rows={items}
        renderActions={(row) => (
          <>
            <button className="btn btn-sm btn-outline" onClick={() => openDetails(row.id)}>
              Details
            </button>
            <button className="btn btn-sm btn-danger" onClick={() => handleDelete(row.id)}>
              Supprimer
            </button>
          </>
        )}
      />

      {current ? (
        <DetailPanel title={`Role: ${current.titre}`}>
          <div className="detail-grid">
            <div className="form-span-2"><strong>Description:</strong> {current.description || "-"}</div>
            <div className="form-span-2"><strong>Users:</strong> {roleUsers.map((user) => `${user.prenom} ${user.nom}`).join(", ") || "-"}</div>
          </div>
        </DetailPanel>
      ) : null}

      <Modal open={formOpen} title="Creer un role" onClose={() => setFormOpen(false)} width="700px">
        <RoleForm
          onSubmit={handleSubmit}
          onCancel={() => setFormOpen(false)}
          saving={loading}
        />
      </Modal>
    </div>
  );
}
