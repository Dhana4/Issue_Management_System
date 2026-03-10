import React, { createContext, useContext, useReducer, useCallback } from 'react';
import * as api from '../services/api';

const DemoContext = createContext();

const initialState = {
  sessionId: null,
  running: false,
  messages: [],          // { role: 'ai'|'user', html: string }
  formSections: [],      // { section, fields[] }
  suggestions: [],
  inputMode: null,       // 'suggestions' | 'freetext' | null
  progress: 0,
  handbook: null,        // { section, content } | null
  typing: false,
  validation: null,      // { checks[], valid } | null
  submission: null,      // { reportId, notifications[] } | null
  showValidation: false,
  showSuccess: false,
  showSlaWarning: false,          // 24-hour rule enforcement popup
  slaViolation: null,             // { hoursElapsed } | null
  slaJustification: '',           // user-entered justification text
  slaJustificationSubmitted: false,
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_SESSION':
      return { ...state, sessionId: action.sessionId, running: true };
    case 'SET_TYPING':
      return { ...state, typing: action.value };
    case 'ADD_MESSAGE':
      return { ...state, messages: [...state.messages, action.msg] };
    case 'SET_SUGGESTIONS':
      return { ...state, suggestions: action.suggestions || [], inputMode: action.inputMode };
    case 'ADD_FORM_SECTION':
      return { ...state, formSections: [...state.formSections, action.section] };
    case 'SET_PROGRESS':
      return { ...state, progress: action.progress };
    case 'SET_HANDBOOK':
      return { ...state, handbook: action.handbook };
    case 'SET_VALIDATION':
      return { ...state, validation: action.data, showValidation: true };
    case 'SET_SUBMISSION':
      return { ...state, submission: action.data, showSuccess: true, showValidation: false };
    case 'CLOSE_VALIDATION':
      return { ...state, showValidation: false };
    case 'CLOSE_SUCCESS':
      return { ...state, showSuccess: false };
    case 'SET_SLA_WARNING':
      return { ...state, showSlaWarning: true, slaViolation: action.data };
    case 'CLOSE_SLA_WARNING':
      return { ...state, showSlaWarning: false };
    case 'SET_SLA_JUSTIFICATION':
      return { ...state, slaJustification: action.text };
    case 'SLA_JUSTIFICATION_SUBMITTED':
      return { ...state, slaJustificationSubmitted: true, showSlaWarning: false };
    case 'RESET':
      return { ...initialState };
    default:
      return state;
  }
}

export function DemoProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const startDemo = useCallback(async () => {
    dispatch({ type: 'RESET' });
    try {
      const { sessionId } = await api.createSession();
      dispatch({ type: 'SET_SESSION', sessionId });
      // Send initial step (no user message)
      await fetchAIStep(sessionId, null, dispatch);
    } catch (err) {
      console.error('Failed to start demo:', err);
    }
  }, []);

  const sendUserMessage = useCallback(async (text) => {
    if (!state.sessionId) return;
    dispatch({ type: 'ADD_MESSAGE', msg: { role: 'user', html: text } });
    dispatch({ type: 'SET_SUGGESTIONS', suggestions: [], inputMode: null });

    if (text === 'Validate & Submit') {
      try {
        const data = await api.validateReport(state.sessionId);
        if (data.requiresSlaJustification) {
          // Show the 24-hour rule enforcement popup instead of validation
          dispatch({ type: 'SET_SLA_WARNING', data: { hoursElapsed: data.slaHoursElapsed, fromValidation: true } });
          return;
        }
        dispatch({ type: 'SET_VALIDATION', data });
      } catch (err) {
        console.error('Validation failed:', err);
      }
      return;
    }

    await fetchAIStep(state.sessionId, text, dispatch);
  }, [state.sessionId]);

  const doSubmit = useCallback(async () => {
    if (!state.sessionId) return;
    try {
      const data = await api.submitReport(state.sessionId);
      dispatch({ type: 'SET_SUBMISSION', data });
    } catch (err) {
      console.error('Submission failed:', err);
    }
  }, [state.sessionId]);

  const resetDemo = useCallback(() => {
    dispatch({ type: 'RESET' });
  }, []);

  const closeHandbook = useCallback(() => {
    dispatch({ type: 'SET_HANDBOOK', handbook: null });
  }, []);

  const closeValidation = useCallback(() => {
    dispatch({ type: 'CLOSE_VALIDATION' });
  }, []);

  const closeSuccess = useCallback(() => {
    dispatch({ type: 'CLOSE_SUCCESS' });
  }, []);

  const closeSlaWarning = useCallback(() => {
    dispatch({ type: 'CLOSE_SLA_WARNING' });
  }, []);

  const setSlaJustification = useCallback((text) => {
    dispatch({ type: 'SET_SLA_JUSTIFICATION', text });
  }, []);

  const submitSlaJustification = useCallback(async () => {
    if (!state.sessionId || !state.slaJustification.trim()) return;
    try {
      await api.submitSlaJustification(state.sessionId, state.slaJustification);
      dispatch({ type: 'SLA_JUSTIFICATION_SUBMITTED' });
      // Now re-run validation
      const data = await api.validateReport(state.sessionId);
      dispatch({ type: 'SET_VALIDATION', data });
    } catch (err) {
      console.error('SLA justification failed:', err);
    }
  }, [state.sessionId, state.slaJustification]);

  const value = {
    ...state,
    startDemo,
    sendUserMessage,
    doSubmit,
    resetDemo,
    closeHandbook,
    closeValidation,
    closeSuccess,
    closeSlaWarning,
    setSlaJustification,
    submitSlaJustification,
  };

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

async function fetchAIStep(sessionId, userMessage, dispatch) {
  dispatch({ type: 'SET_TYPING', value: true });
  await delay(1000 + Math.random() * 800);

  try {
    const resp = await api.sendMessage(sessionId, userMessage);
    dispatch({ type: 'SET_TYPING', value: false });
    dispatch({ type: 'ADD_MESSAGE', msg: { role: 'ai', html: resp.ai } });

    if (resp.formUpdate) {
      dispatch({ type: 'ADD_FORM_SECTION', section: resp.formUpdate });
    }
    if (resp.handbook) {
      dispatch({ type: 'SET_HANDBOOK', handbook: resp.handbook });
    }
    dispatch({ type: 'SET_PROGRESS', progress: resp.progress || 0 });
    dispatch({
      type: 'SET_SUGGESTIONS',
      suggestions: resp.suggestions || [],
      inputMode: resp.inputMode || null,
    });
  } catch (err) {
    dispatch({ type: 'SET_TYPING', value: false });
    console.error('AI step failed:', err);
  }
}

function delay(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

export function useDemo() {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error('useDemo must be inside DemoProvider');
  return ctx;
}
