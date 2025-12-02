<template>
  <div>
    <h2 class="mb-3">My Profile</h2>

    <!-- Loading state -->
    <div v-if="loading" class="alert alert-info">
      Loading your profile...
    </div>

    <!-- Error state -->
    <div v-else-if="error" class="alert alert-danger">
      {{ error }}
    </div>

    <!-- No profile found (should be rare if auth works) -->
    <div v-else-if="!profile" class="alert alert-warning">
      No profile data available.
    </div>

    <!-- Profile display + edit form -->
    <div v-else class="card shadow-sm">
      <div class="card-body">
        <h5 class="card-title mb-3">{{ profile.name }}</h5>

        <p class="card-text mb-1">
          <strong>Email:</strong> {{ profile.email }}
        </p>
        <p class="card-text mb-1" v-if="profile.age !== null">
          <strong>Age:</strong> {{ profile.age }}
        </p>
        <p class="card-text mb-3" v-if="profile.weight !== null">
          <strong>Weight:</strong> {{ profile.weight }} kg
        </p>

        <hr />

        <h6 class="mb-3">Update Profile</h6>

        <form @submit.prevent="handleUpdate">
          <div class="mb-3">
            <label for="name" class="form-label">Name</label>
            <input
              id="name"
              type="text"
              class="form-control"
              v-model="form.name"
              placeholder="Your name"
            />
          </div>

          <div class="mb-3">
            <label for="age" class="form-label">Age</label>
            <input
              id="age"
              type="number"
              class="form-control"
              v-model.number="form.age"
              placeholder="Your age"
              min="0"
            />
          </div>

          <div class="mb-3">
            <label for="weight" class="form-label">Weight (kg)</label>
            <input
              id="weight"
              type="number"
              class="form-control"
              v-model.number="form.weight"
              placeholder="Your weight in kg"
              min="0"
              step="0.1"
            />
          </div>

          <button
            type="submit"
            class="btn btn-primary"
            :disabled="updating"
          >
            <span v-if="updating">Saving...</span>
            <span v-else>Save Changes</span>
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import api from "../services/api";

const loading = ref(false);
const updating = ref(false);
const error = ref("");
const profile = ref(null);

const form = reactive({
  name: "",
  age: null,
  weight: null,
});

// Load profile from /auth/me
async function loadProfile() {
  loading.value = true;
  error.value = "";
  try {
    const res = await api.get("/auth/me");
    profile.value = res.data;

    // initialize form with current profile values
    form.name = profile.value.name || "";
    form.age = profile.value.age ?? null;
    form.weight = profile.value.weight ?? null;

    // keep navbar greeting in sync
    localStorage.setItem("user", JSON.stringify(profile.value));
  } catch (err) {
    console.error("Failed to load profile:", err);
    error.value =
      err.response?.data?.message || "Failed to load profile from server.";
  } finally {
    loading.value = false;
  }
}

async function handleUpdate() {
  updating.value = true;
  error.value = "";
  try {
    const payload = {
      name: form.name,
      age: form.age === null || form.age === "" ? null : form.age,
      weight: form.weight === null || form.weight === "" ? null : form.weight,
    };

    const res = await api.put("/auth/me", payload);
    profile.value = res.data;

    // sync localStorage for navbar
    localStorage.setItem("user", JSON.stringify(profile.value));
  } catch (err) {
    console.error("Failed to update profile:", err);
    error.value =
      err.response?.data?.message || "Failed to update profile on server.";
  } finally {
    updating.value = false;
  }
}

onMounted(loadProfile);
</script>
