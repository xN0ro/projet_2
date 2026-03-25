import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import entityApi from "../../api/entityApi";
import { extractApiError } from "../../utils/extractApiError";

export function createCrudSlice(config) {
  const fetchList = createAsyncThunk(
    `${config.name}/fetchList`,
    async (params = {}, thunkApi) => {
      try {
        const response = await entityApi.list(config.endpoint, params);
        const payload = response.data?.data ?? response.data ?? {};
        const items = config.paginated
          ? payload[config.listKey] || []
          : Array.isArray(payload)
            ? payload
            : payload[config.listKey] || [];
        return {
          items,
          total: payload.total ?? items.length,
          currentPage: payload.currentPage ?? 1,
          totalPages: payload.totalPages ?? 1,
          params
        };
      } catch (error) {
        return thunkApi.rejectWithValue(extractApiError(error));
      }
    }
  );

  const fetchOne = createAsyncThunk(
    `${config.name}/fetchOne`,
    async (id, thunkApi) => {
      try {
        const response = await entityApi.getById(config.endpoint, id);
        return response.data?.data ?? response.data ?? null;
      } catch (error) {
        return thunkApi.rejectWithValue(extractApiError(error));
      }
    }
  );

  const createItem = createAsyncThunk(
    `${config.name}/createItem`,
    async ({ payload, isFormData = false }, thunkApi) => {
      try {
        const response = await entityApi.create(config.endpoint, payload, isFormData);
        return response.data;
      } catch (error) {
        return thunkApi.rejectWithValue(extractApiError(error));
      }
    }
  );

  const updateItem = createAsyncThunk(
    `${config.name}/updateItem`,
    async ({ id, payload, isFormData = false }, thunkApi) => {
      try {
        const response = await entityApi.update(config.endpoint, id, payload, isFormData);
        return response.data;
      } catch (error) {
        return thunkApi.rejectWithValue(extractApiError(error));
      }
    }
  );

  const deleteItem = createAsyncThunk(
    `${config.name}/deleteItem`,
    async (id, thunkApi) => {
      try {
        const response = await entityApi.remove(config.endpoint, id);
        return response.data;
      } catch (error) {
        return thunkApi.rejectWithValue(extractApiError(error));
      }
    }
  );

  const uploadAsset = createAsyncThunk(
    `${config.name}/uploadAsset`,
    async ({ id, payload }, thunkApi) => {
      try {
        const response = await entityApi.upload(
          config.endpoint,
          id,
          payload,
          config.assetRoute || "image"
        );
        return response.data;
      } catch (error) {
        return thunkApi.rejectWithValue(extractApiError(error));
      }
    }
  );

  const initialState = {
    items: [],
    current: null,
    total: 0,
    currentPage: 1,
    totalPages: 1,
    loading: false,
    error: "",
    success: "",
    lastParams: { page: 1, size: 10, search: "" }
  };

  const slice = createSlice({
    name: config.name,
    initialState,
    reducers: {
      clearStatus(state) {
        state.error = "";
        state.success = "";
      },
      clearCurrent(state) {
        state.current = null;
      }
    },
    extraReducers: (builder) => {
      builder
        .addCase(fetchList.pending, (state) => {
          state.loading = true;
          state.error = "";
        })
        .addCase(fetchList.fulfilled, (state, action) => {
          state.loading = false;
          state.items = action.payload.items;
          state.total = action.payload.total;
          state.currentPage = action.payload.currentPage;
          state.totalPages = action.payload.totalPages;
          state.lastParams = {
            page: action.payload.params?.page ?? 1,
            size: action.payload.params?.size ?? 10,
            search: action.payload.params?.search ?? ""
          };
        })
        .addCase(fetchList.rejected, (state, action) => {
          state.loading = false;
          state.error = action.payload || "Erreur de chargement.";
        })
        .addCase(fetchOne.pending, (state) => {
          state.loading = true;
          state.error = "";
        })
        .addCase(fetchOne.fulfilled, (state, action) => {
          state.loading = false;
          state.current = action.payload;
        })
        .addCase(fetchOne.rejected, (state, action) => {
          state.loading = false;
          state.error = action.payload || "Erreur de chargement.";
        })
        .addCase(createItem.pending, (state) => {
          state.loading = true;
          state.error = "";
          state.success = "";
        })
        .addCase(createItem.fulfilled, (state, action) => {
          state.loading = false;
          state.success = action.payload?.message || "Element cree avec succes.";
        })
        .addCase(createItem.rejected, (state, action) => {
          state.loading = false;
          state.error = action.payload || "Creation impossible.";
        })
        .addCase(updateItem.pending, (state) => {
          state.loading = true;
          state.error = "";
          state.success = "";
        })
        .addCase(updateItem.fulfilled, (state, action) => {
          state.loading = false;
          state.success = action.payload?.message || "Element mis a jour.";
        })
        .addCase(updateItem.rejected, (state, action) => {
          state.loading = false;
          state.error = action.payload || "Mise a jour impossible.";
        })
        .addCase(deleteItem.pending, (state) => {
          state.loading = true;
          state.error = "";
          state.success = "";
        })
        .addCase(deleteItem.fulfilled, (state, action) => {
          state.loading = false;
          state.success = action.payload?.message || "Element supprime.";
        })
        .addCase(deleteItem.rejected, (state, action) => {
          state.loading = false;
          state.error = action.payload || "Suppression impossible.";
        })
        .addCase(uploadAsset.fulfilled, (state, action) => {
          state.success = action.payload?.message || "Image mise a jour.";
        })
        .addCase(uploadAsset.rejected, (state, action) => {
          state.error = action.payload || "Upload impossible.";
        });
    }
  });

  return {
    reducer: slice.reducer,
    actions: slice.actions,
    thunks: {
      fetchList,
      fetchOne,
      createItem,
      updateItem,
      deleteItem,
      uploadAsset
    }
  };
}
