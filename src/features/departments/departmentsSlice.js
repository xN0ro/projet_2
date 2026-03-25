import { createCrudSlice } from "../crud/createCrudSlice";

const departmentsCrud = createCrudSlice({
  name: "departments",
  endpoint: "/departments",
  listKey: "departments",
  paginated: true
});

export const {
  fetchList: fetchDepartments,
  fetchOne: fetchDepartment,
  createItem: createDepartment,
  updateItem: updateDepartment,
  deleteItem: deleteDepartment,
  uploadAsset: uploadDepartmentImage
} = departmentsCrud.thunks;

export const { clearStatus, clearCurrent } = departmentsCrud.actions;
export default departmentsCrud.reducer;
