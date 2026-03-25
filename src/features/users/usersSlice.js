import { createCrudSlice } from "../crud/createCrudSlice";

const usersCrud = createCrudSlice({
  name: "users",
  endpoint: "/users",
  listKey: "users",
  paginated: true,
  assetRoute: "photo"
});

export const {
  fetchList: fetchUsers,
  fetchOne: fetchUser,
  createItem: createUser,
  updateItem: updateUser,
  deleteItem: deleteUser,
  uploadAsset: uploadUserPhoto
} = usersCrud.thunks;

export const { clearStatus, clearCurrent } = usersCrud.actions;
export default usersCrud.reducer;
