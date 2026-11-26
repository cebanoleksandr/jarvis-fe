import { createSlice } from '@reduxjs/toolkit';

interface UiState {
  /** The chat search dialog (opened from the sidebar or with `/`). */
  searchOpen: boolean;
}

const initialState: UiState = { searchOpen: false };

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    openSearchAC: (state) => {
      state.searchOpen = true;
    },
    closeSearchAC: (state) => {
      state.searchOpen = false;
    },
  },
});

export const { openSearchAC, closeSearchAC } = uiSlice.actions;
export default uiSlice.reducer;
