<template>
  <div class="container mt-4">
    <h2>My Workouts</h2>

    <!-- Add Workout Form -->
    <div class="card p-3 mb-3">
      <h5>Add Workout</h5>

      <div class="row g-2">
        <div class="col-md-3">
          <input
            v-model="newWorkout.type"
            class="form-control"
            placeholder="Workout type (e.g. Cardio)"
          />
        </div>

        <div class="col-md-3">
          <input
            v-model.number="newWorkout.duration"
            type="number"
            min="1"
            class="form-control"
            placeholder="Duration (minutes)"
          />
        </div>

        <div class="col-md-3">
          <input
            v-model.number="newWorkout.calories"
            type="number"
            min="0"
            class="form-control"
            placeholder="Calories burned"
          />
        </div>

        <div class="col-md-3">
          <div class="d-flex gap-2">
            <input
              v-model="newWorkout.date"
              type="date"
              class="form-control"
            />
            <button class="btn btn-success" @click="addWorkout">Add</button>
          </div>
        </div>
      </div>

      <p v-if="error" class="text-danger mt-2">{{ error }}</p>
      <p v-if="success" class="text-success mt-2">{{ success }}</p>
    </div>

    <!-- Workouts Table -->
    <table class="table table-bordered" v-if="workouts.length">
      <thead class="table-light">
        <tr>
          <th>Type</th>
          <th>Duration (min)</th>
          <th>Calories</th>
          <th>Date</th>
          <th width="120">Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="w in workouts" :key="w.id">
          <td>{{ w.type }}</td>
          <td>{{ w.duration }}</td>
          <td>{{ w.calories }}</td>
          <td>{{ formatDate(w.date) }}</td>
          <td>
            <button class="btn btn-danger btn-sm" @click="deleteWorkout(w.id)">
              Delete
            </button>
          </td>
        </tr>
      </tbody>
    </table>

    <p v-else class="text-muted mt-3">No workouts logged yet.</p>
  </div>
</template>

<script>
import api from "../services/api";

export default {
  data() {
    return {
      workouts: [],
      newWorkout: {
        type: "",
        duration: "",
        calories: "",
        date: ""
      },
      error: "",
      success: ""
    };
  },

  mounted() {
    this.loadWorkouts();
  },

  methods: {
    async loadWorkouts() {
      try {
        const res = await api.get("/workouts");
        this.workouts = res.data;
      } catch (err) {
        console.error(err);
        this.error = "Failed to load workouts.";
      }
    },

    async addWorkout() {
      this.error = "";
      this.success = "";

      if (
        !this.newWorkout.type ||
        !this.newWorkout.duration ||
        !this.newWorkout.calories ||
        !this.newWorkout.date
      ) {
        this.error = "All fields are required.";
        return;
      }

      try {
        const payload = {
          type: this.newWorkout.type,
          duration: Number(this.newWorkout.duration),
          calories: Number(this.newWorkout.calories),
          date: this.newWorkout.date
        };

        const res = await api.post("/workouts", payload);
        this.workouts.push(res.data);

        this.newWorkout = { type: "", duration: "", calories: "", date: "" };
        this.success = "Workout added.";
      } catch (err) {
        console.error(err.response?.data || err.message);
        this.error =
          err.response?.data?.message || "Failed to add workout.";
      }
    },

    async deleteWorkout(id) {
      if (!confirm("Delete this workout?")) return;

      try {
        await api.delete(`/workouts/${id}`);
        this.workouts = this.workouts.filter((w) => w.id !== id);
      } catch (err) {
        console.error(err);
        alert("Failed to delete workout.");
      }
    },

    formatDate(dateStr) {
      return new Date(dateStr).toLocaleDateString();
    }
  }
};
</script>
