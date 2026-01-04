import { createSlice } from "@reduxjs/toolkit";
import axios from "axios";

const BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:4000";

const heroSlice = createSlice({
  name: "hero",
  initialState: { loading: false, hero: null, error: null, message: null },
  reducers: {
    getHeroRequest(state) { state.loading = true; state.error = null },
    getHeroSuccess(state, action) { state.loading = false; state.hero = action.payload; state.error = null },
    getHeroFailed(state, action) { state.loading = false; state.error = action.payload },
    updateHeroRequest(state) { state.loading = true; state.error = null; state.message = null },
    updateHeroSuccess(state, action) { state.loading = false; state.message = action.payload; state.error = null },
    updateHeroFailed(state, action) { state.loading = false; state.error = action.payload; state.message = null },
    clearHeroErrors(state) { state.error = null },
    resetHeroSlice(state) { state.error = null; state.message = null; state.loading = false }
  }
});

export const getHero = () => async (dispatch) => {
  dispatch(heroSlice.actions.getHeroRequest());
  try {
    const response = await axios.get(`${BASE_URL}/api/v1/hero/get`);
    dispatch(heroSlice.actions.getHeroSuccess(response.data.hero));
  } catch (error) {
    dispatch(heroSlice.actions.getHeroFailed(error.response?.data?.message || error.message));
  }
};

export const updateHero = (formData) => async (dispatch) => {
  dispatch(heroSlice.actions.updateHeroRequest());
  try {
    const response = await axios.put(`${BASE_URL}/api/v1/hero/update`, formData, { withCredentials: true });
    dispatch(heroSlice.actions.updateHeroSuccess(response.data.message));
    dispatch(heroSlice.actions.clearHeroErrors());
  } catch (error) {
    dispatch(heroSlice.actions.updateHeroFailed(error.response?.data?.message || error.message));
  }
};

export const clearHeroErrors = () => (dispatch) => { dispatch(heroSlice.actions.clearHeroErrors()) };
export const resetHeroSlice = () => (dispatch) => { dispatch(heroSlice.actions.resetHeroSlice()) };

export default heroSlice.reducer;