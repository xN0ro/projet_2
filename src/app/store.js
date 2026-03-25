import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice";
import usersReducer from "../features/users/usersSlice";
import departmentsReducer from "../features/departments/departmentsSlice";
import subjectsReducer from "../features/subjects/subjectsSlice";
import laboratoriesReducer from "../features/laboratories/laboratoriesSlice";
import equipmentReducer from "../features/equipment/equipmentSlice";
import rolesReducer from "../features/roles/rolesSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    users: usersReducer,
    departments: departmentsReducer,
    subjects: subjectsReducer,
    laboratories: laboratoriesReducer,
    equipment: equipmentReducer,
    roles: rolesReducer
  }
});
