import { createCrudSlice } from "../crud/createCrudSlice";

const rolesCrud = createCrudSlice({
  name: "roles",
  endpoint: "/roles",
  listKey: "roles",
  paginated: false
});

export const {
  fetchList: fetchRoles,
  fetchOne: fetchRole,
  createItem: createRole,
  updateItem: updateRole,
  deleteItem: deleteRole
} = rolesCrud.thunks;

export const { clearStatus, clearCurrent } = rolesCrud.actions;
export default rolesCrud.reducer;
