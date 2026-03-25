import { createCrudSlice } from "../crud/createCrudSlice";

const equipmentCrud = createCrudSlice({
  name: "equipment",
  endpoint: "/equipment",
  listKey: "equipments",
  paginated: true
});

export const {
  fetchList: fetchEquipment,
  fetchOne: fetchEquipmentItem,
  createItem: createEquipment,
  updateItem: updateEquipment,
  deleteItem: deleteEquipment,
  uploadAsset: uploadEquipmentImage
} = equipmentCrud.thunks;

export const { clearStatus, clearCurrent } = equipmentCrud.actions;
export default equipmentCrud.reducer;
