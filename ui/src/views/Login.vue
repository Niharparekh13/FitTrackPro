<template>
  <div class="row justify-content-center">
    <div class="col-md-6">
      <h2 class="mb-3 text-center">Login to FitTrack Pro</h2>

      <!-- General error from server / network -->
      <div v-if="generalError" class="alert alert-danger">
        {{ generalError }}
      </div>

      <form @submit.prevent="handleSubmit" novalidate>
        <!-- Email -->
        <div class="mb-3">
          <label for="email" class="form-label">Email</label>
          <input
            id="email"
            type="email"
            class="form-control"
            v-model="email"
            :class="{ 'is-invalid': errors.email }"
            placeholder="you@example.com"
          />
          <div class="invalid-feedback" v-if="errors.email">
            {{ errors.email }}
          </div>
        </div>

        <!-- Password -->
        <div class="mb-3">
          <label for="password" class="form-label">Password</label>
          <input
            id="password"
            type="password"
            class="form-control"
            v-model="password"
            :class="{ 'is-invalid': errors.password }"
            placeholder="Enter your password"
          />
          <div class="invalid-feedback" v-if="errors.password">
            {{ errors.password }}
          </div>
        </div>

        <button
          type="submit"
          class="btn btn-primary w-100"
          :disabled="loading"
        >
          <span v-if="loading">Logging in...</span>
          <span v-else>Login</span>
        </button>
      </form>

      <p class="mt-3 text-center">
        Don’t have an account?
        <router-link to="/register">Register here</router-link>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from "vue";
import { useRouter } from "vue-router";
import api from "../services/api"; // ✅ use shared API client

const router = useRouter();

const email = ref("");
const password = ref("");
const loading = ref(false);
const generalError = ref("");

const errors = reactive({
  email: "",
  password: "",
});

function validateForm() {
  let valid = true;
  errors.email = "";
  errors.password = "";
  generalError.value = "";

  if (!email.value) {
    errors.email = "Email is required.";
    valid = false;
  }

  if (!password.value) {
    errors.password = "Password is required.";
    valid = false;
  }

  return valid;
}

async function handleSubmit() {
  if (!validateForm()) return;

  loading.value = true;
  generalError.value = "";

  try {
    // hits: http://localhost:4000/api/auth/login
    const res = await api.post("/auth/login", {
      email: email.value,
      password: password.value,
    });

    const data = res.data;
    console.log("LOGIN RESPONSE:", data);

    const { token, user } = data;

    if (!token) {
      generalError.value = "Login failed: token not received from server.";
      return;
    }

    // store JWT + user for later use
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user || {}));

    // redirect to secured dashboard
    await router.push("/dashboard");
  } catch (err) {
    console.error("LOGIN ERROR:", err);
    if (err.response?.data?.message) {
      generalError.value = err.response.data.message;
    } else {
      generalError.value = "Unable to connect to server. Please try again.";
    }
  } finally {
    loading.value = false;
  }
}
</script>
