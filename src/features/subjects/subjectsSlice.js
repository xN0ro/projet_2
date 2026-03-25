import { createCrudSlice } from "../crud/createCrudSlice";

const subjectsCrud = createCrudSlice({
  name: "subjects",
  endpoint: "/subjects",
  listKey: "subjects",
  paginated: true
});

export const {
  fetchList: fetchSubjects,
  fetchOne: fetchSubject,
  createItem: createSubject,
  updateItem: updateSubject,
  deleteItem: deleteSubject,
  uploadAsset: uploadSubjectImage
} = subjectsCrud.thunks;

export const { clearStatus, clearCurrent } = subjectsCrud.actions;
export default subjectsCrud.reducer;
