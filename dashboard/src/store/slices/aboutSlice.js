import { createSlice } from "@reduxjs/toolkit";
import axios from "axios";

const BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:4000";

const aboutSlice = createSlice({
  name: "about",
  initialState: {
    loading: false,
    about: null,
    error: null,
    message: null,
  },
  reducers: {
    getAboutRequest(state) {
      state.loading = true;
      state.error = null;
    },
    getAboutSuccess(state, action) {
      state.loading = false;
      state.about = action.payload;
      state.error = null;
    },
    getAboutFailed(state, action) {
      state.loading = false;
      state.error = action.payload;
    },
    updateAboutRequest(state) {
      state.loading = true;
      state.error = null;
      state.message = null;
    },
    updateAboutSuccess(state, action) {
      state.loading = false;
      state.message = action.payload;
      state.error = null;
    },
    updateAboutFailed(state, action) {
      state.loading = false;
      state.error = action.payload;
      state.message = null;
    },
    clearAboutErrors(state) {
      state.error = null;
    },
    resetAboutSlice(state) {
      state.error = null;
      state.message = null;
      state.loading = false;
    },
  },
});

export const getAbout = () => async (dispatch) => {
  dispatch(aboutSlice.actions.getAboutRequest());
  try {
    const response = await axios.get(`${BASE_URL}/api/v1/about/get`);
    dispatch(aboutSlice.actions.getAboutSuccess(response.data.about));
  } catch (error) {
    dispatch(aboutSlice.actions.getAboutFailed(error.response?.data?.message || error.message));
  }
};

export const updateAbout = (formData) => async (dispatch) => {
  dispatch(aboutSlice.actions.updateAboutRequest());
  try {
    const response = await axios.put(`${BASE_URL}/api/v1/about/update`, formData, {
      withCredentials: true,
    });
    dispatch(aboutSlice.actions.updateAboutSuccess(response.data.message));
    dispatch(aboutSlice.actions.clearAboutErrors());
  } catch (error) {
    dispatch(aboutSlice.actions.updateAboutFailed(error.response?.data?.message || error.message));
  }
};

export const clearAboutErrors = () => (dispatch) => {
  dispatch(aboutSlice.actions.clearAboutErrors());
};

export const resetAboutSlice = () => (dispatch) => {
  dispatch(aboutSlice.actions.resetAboutSlice());
};

export default aboutSlice.reducer;
