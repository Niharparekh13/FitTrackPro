<template>
  <div class="row justify-content-center">
    <div class="col-md-6">
      <h2 class="mb-3 text-center">Create Your FitTrack Pro Account</h2>

      <div v-if="generalError" class="alert alert-danger">
        {{ generalError }}
      </div>

      <div v-if="successMessage" class="alert alert-success">
        {{ successMessage }}
      </div>

      <form @submit.prevent="handleSubmit" novalidate>
        <!-- Name -->
        <div class="mb-3">
          <label for="name" class="form-label">Full Name</label>
          <input
            id="name"
            type="text"
            class="form-control"
            v-model="name"
            :class="{ 'is-invalid': errors.name }"
            placeholder="John Doe"
          />
          <div class="invalid-feedback" v-if="errors.name">
            {{ errors.name }}
          </div>
        </div>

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
            placeholder="Minimum 6 characters"
          />
          <div class="invalid-feedback" v-if="errors.password">
            {{ errors.password }}
          </div>
        </div>

        <!-- Confirm Password -->
        <div class="mb-3">
          <label for="confirmPassword" class="form-label">Confirm Password</label>
          <input
            id="confirmPassword"
            type="password"
            class="form-control"
            v-model="confirmPassword"
            :class="{ 'is-invalid': errors.confirmPassword }"
            placeholder="Re-enter password"
          />
          <div class="invalid-feedback" v-if="errors.confirmPassword">
            {{ errors.confirmPassword }}
          </div>
        </div>

        <!-- Age -->
        <div class="mb-3">
          <label for="age" class="form-label">Age</label>
          <input
            id="age"
            type="number"
            class="form-control"
            v-model.number="age"
            :class="{ 'is-invalid': errors.age }"
            min="10"
            max="100"
          />
          <div class="invalid-feedback" v-if="errors.age">
            {{ errors.age }}
          </div>
        </div>

        <!-- Weight -->
        <div class="mb-3">
          <label for="weight" class="form-label">Weight (kg)</label>
          <input
            id="weight"
            type="number"
            class="form-control"
            v-model.number="weight"
            :class="{ 'is-invalid': errors.weight }"
            min="20"
            max="300"
          />
          <div class="invalid-feedback" v-if="errors.weight">
            {{ errors.weight }}
          </div>
        </div>

        <button
          type="submit"
          class="btn btn-success w-100"
          :disabled="loading"
        >
          <span v-if="loading">Creating account...</span>
          <span v-else>Register</span>
        </button>
      </form>

      <p class="mt-3 text-center">
        Already have an account?
        <router-link to="/login">Login here</router-link>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from "vue";
import { useRouter } from "vue-router";
import { API_BASE_URL } from "../api";

const router = useRouter();

const name = ref("");
const email = ref("");
const password = ref("");
const confirmPassword = ref("");
const age = ref(null);
const weight = ref(null);

const loading = ref(false);
const generalError = ref("");
const successMessage = ref("");

const errors = reactive({
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
  age: "",
  weight: ""
});

function validateForm() {
  let valid = true;
  generalError.value = "";
  successMessage.value = "";

  errors.name = "";
  errors.email = "";
  errors.password = "";
  errors.confirmPassword = "";
  errors.age = "";
  errors.weight = "";

  if (!name.value) {
    errors.name = "Name is required.";
    valid = false;
  }

  if (!email.value) {
    errors.email = "Email is required.";
    valid = false;
  }

  if (!password.value) {
    errors.password = "Password is required.";
    valid = false;
  } else if (password.value.length < 6) {
    errors.password = "Password must be at least 6 characters.";
    valid = false;
  }

  if (!confirmPassword.value) {
    errors.confirmPassword = "Please confirm your password.";
    valid = false;
  } else if (confirmPassword.value !== password.value) {
    errors.confirmPassword = "Passwords do not match.";
    valid = false;
  }

  if (age.value == null || age.value === "") {
    errors.age = "Age is required.";
    valid = false;
  } else if (age.value < 10 || age.value > 100) {
    errors.age = "Age must be between 10 and 100.";
    valid = false;
  }

  if (weight.value == null || weight.value === "") {
    errors.weight = "Weight is required.";
    valid = false;
  } else if (weight.value < 20 || weight.value > 300) {
    errors.weight = "Weight must be between 20 and 300 kg.";
    valid = false;
  }

  return valid;
}

async function handleSubmit() {
  if (!validateForm()) return;

  loading.value = true;
  generalError.value = "";

  try {
    const res = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name: name.value,
        email: email.value,
        password: password.value,
        age: age.value,
        weight: weight.value
      })
    });

    const data = await res.json();
    console.log("REGISTER RESPONSE:", data);

    if (!res.ok) {
      generalError.value = data.message || "Registration failed.";
      loading.value = false;
      return;
    }

    successMessage.value = "Account created successfully! You can now log in.";
    setTimeout(() => {
      router.push("/login");
    }, 1000);
  } catch (err) {
    console.error("REGISTER ERROR:", err);
    generalError.value = "Unable to connect to server. Please try again.";
  } finally {
    loading.value = false;
  }
}
</script>
