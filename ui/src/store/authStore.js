import { reactive } from "vue";

const state = reactive({
  user: null,
  token: localStorage.getItem("token") || null
});

export function useAuthStore() {
  function setAuth(token, user) {
    state.token = token;
    state.user = user;
    localStorage.setItem("token", token);
  }

  function clearAuth() {
    state.token = null;
    state.user = null;
    localStorage.removeItem("token");
  }

  return {
    state,
    setAuth,
    clearAuth
  };
}
