import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { MAX_TRACE_ENTRIES } from '../constants/app.constants';
import type { IApiTraceEntry } from '../types/user.schema';

export interface IInspectorState {
  traces: IApiTraceEntry[];
}

const initialState: IInspectorState = {
  traces: [],
};

const inspectorSlice = createSlice({
  name: 'inspector',
  initialState,
  reducers: {
    recordTrace(state, action: PayloadAction<IApiTraceEntry>) {
      state.traces = [action.payload, ...state.traces].slice(
        0,
        MAX_TRACE_ENTRIES,
      );
    },
    clearTraces(state) {
      state.traces = [];
    },
  },
});

export const { recordTrace, clearTraces } = inspectorSlice.actions;

export const inspectorReducer = inspectorSlice.reducer;
