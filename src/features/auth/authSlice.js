import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { getUserProfile, loginRequest } from "../../api/authApi";
import { extractApiError } from "../../utils/extractApiError";

const initialState = {
  token: localStorage.getItem("token") || "",
  userId: localStorage.getItem("userId") || "",
  user: null,
  status: "idle",
  error: "",
  isReady: false
};

export const login = createAsyncThunk(
  "auth/login",
  async (credentials, thunkApi) => {
    try {
      const loginResponse = await loginRequest(credentials);
      const token = loginResponse.data?.token;
      const user = loginResponse.data?.data;

      if (!token || !user?.id) {
        throw new Error("Reponse de connexion invalide.");
      }

      localStorage.setItem("token", token);
      localStorage.setItem("userId", String(user.id));

      const profileResponse = await getUserProfile(user.id);

      return {
        token,
        userId: String(user.id),
        user: profileResponse.data?.data || user
      };
    } catch (error) {
      return thunkApi.rejectWithValue(extractApiError(error));
    }
  }
);

export const restoreSession = createAsyncThunk(
  "auth/restoreSession",
  async (_, thunkApi) => {
    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("userId");

    if (!token || !userId) {
      return { token: "", userId: "", user: null };
    }

    try {
      const response = await getUserProfile(userId);

      return {
        token,
        userId,
        user: response.data?.data || null
      };
    } catch (error) {
      localStorage.removeItem("token");
      localStorage.removeItem("userId");
      return thunkApi.rejectWithValue(extractApiError(error));
    }
  }
);

export const refreshCurrentUser = createAsyncThunk(
  "auth/refreshCurrentUser",
  async (_, thunkApi) => {
    const userId = thunkApi.getState().auth.userId || localStorage.getItem("userId");

    if (!userId) {
      throw new Error("Aucun utilisateur connecte.");
    }

    try {
      const response = await getUserProfile(userId);
      return response.data?.data || null;
    } catch (error) {
      return thunkApi.rejectWithValue(extractApiError(error));
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout(state) {
      state.token = "";
      state.userId = "";
      state.user = null;
      state.status = "idle";
      state.error = "";
      state.isReady = true;
      localStorage.removeItem("token");
      localStorage.removeItem("userId");
    },
    clearAuthError(state) {
      state.error = "";
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.status = "loading";
        state.error = "";
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.token = action.payload.token;
        state.userId = action.payload.userId;
        state.user = action.payload.user;
        state.error = "";
        state.isReady = true;
      })
      .addCase(login.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Connexion impossible.";
        state.isReady = true;
      })
      .addCase(restoreSession.pending, (state) => {
        state.status = "loading";
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.status = "idle";
        state.token = action.payload.token;
        state.userId = action.payload.userId;
        state.user = action.payload.user;
        state.error = "";
        state.isReady = true;
      })
      .addCase(restoreSession.rejected, (state, action) => {
        state.status = "idle";
        state.token = "";
        state.userId = "";
        state.user = null;
        state.error = action.payload || "";
        state.isReady = true;
      })
      .addCase(refreshCurrentUser.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(refreshCurrentUser.rejected, (state, action) => {
        state.error = action.payload || "Impossible de recharger le profil.";
      });
  }
});

export const { logout, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
