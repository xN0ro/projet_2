import { createCrudSlice } from "../crud/createCrudSlice";

const laboratoriesCrud = createCrudSlice({
  name: "laboratories",
  endpoint: "/laboratories",
  listKey: "laboratories",
  paginated: true
});

export const {
  fetchList: fetchLaboratories,
  fetchOne: fetchLaboratory,
  createItem: createLaboratory,
  updateItem: updateLaboratory,
  deleteItem: deleteLaboratory,
  uploadAsset: uploadLaboratoryImage
} = laboratoriesCrud.thunks;

export const { clearStatus, clearCurrent } = laboratoriesCrud.actions;
export default laboratoriesCrud.reducer;
