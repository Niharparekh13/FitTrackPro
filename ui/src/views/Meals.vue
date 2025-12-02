<template>
  <div class="container mt-4">
    <h2>My Meals</h2>

    <!-- Add Meal Form -->
    <div class="card p-3 mb-3">
      <h5>Add Meal</h5>

      <div class="row g-2">
        <div class="col-md-3">
          <input
            v-model="newMeal.name"
            class="form-control"
            placeholder="Meal name (e.g. Breakfast)"
          />
        </div>

        <div class="col-md-3">
          <input
            v-model.number="newMeal.calories"
            type="number"
            min="0"
            class="form-control"
            placeholder="Calories"
          />
        </div>

        <div class="col-md-3">
          <input
            v-model="newMeal.date"
            type="date"
            class="form-control"
          />
        </div>

        <div class="col-md-3">
          <div class="d-flex gap-2">
            <button class="btn btn-success" @click="addMeal">Add Meal</button>
          </div>
        </div>
      </div>

      <p v-if="error" class="text-danger mt-2">{{ error }}</p>
      <p v-if="success" class="text-success mt-2">{{ success }}</p>
    </div>

    <!-- Meal History Table -->
    <div class="card">
      <div class="card-header d-flex justify-content-between">
        <span>Meal History</span>
        <span>Total meals: {{ meals.length }}</span>
      </div>

      <div class="card-body p-0">
        <table class="table mb-0" v-if="meals.length">
          <thead class="table-light">
            <tr>
              <th>Name</th>
              <th>Calories</th>
              <th>Date</th>
              <th width="120">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="m in meals" :key="m.id">
              <td>{{ m.name }}</td>
              <td>{{ m.calories }}</td>
              <td>{{ formatDate(m.date) }}</td>
              <td>
                <button
                  class="btn btn-sm btn-danger"
                  @click="deleteMeal(m.id)"
                >
                  Delete
                </button>
              </td>
            </tr>
          </tbody>
        </table>

        <p v-else class="text-muted m-3">
          No meals logged yet. Add your first meal above.
        </p>
      </div>
    </div>
  </div>
</template>

<script>
import api from "../services/api";

export default {
  data() {
    return {
      meals: [],
      newMeal: {
        name: "",
        calories: "",
        date: ""
      },
      error: "",
      success: ""
    };
  },

  mounted() {
    this.loadMeals();
  },

  methods: {
    async loadMeals() {
      try {
        const res = await api.get("/meals");
        this.meals = res.data;
      } catch (err) {
        console.error(err);
        this.error = "Failed to load meals.";
      }
    },

    async addMeal() {
      this.error = "";
      this.success = "";

      if (!this.newMeal.name || !this.newMeal.calories || !this.newMeal.date) {
        this.error = "All fields are required.";
        return;
      }

      try {
        const payload = {
          name: this.newMeal.name,
          calories: Number(this.newMeal.calories),
          date: this.newMeal.date
        };

        const res = await api.post("/meals", payload);
        this.meals.push(res.data);

        this.newMeal = { name: "", calories: "", date: "" };
        this.success = "Meal added.";
      } catch (err) {
        console.error(err.response?.data || err.message);
        this.error =
          err.response?.data?.message || "Failed to add meal.";
      }
    },

    async deleteMeal(id) {
      if (!confirm("Delete this meal?")) return;

      try {
        await api.delete(`/meals/${id}`);
        this.meals = this.meals.filter(m => m.id !== id);
      } catch (err) {
        console.error(err);
        alert("Failed to delete meal.");
      }
    },

    formatDate(dateStr) {
      return new Date(dateStr).toLocaleDateString();
    }
  }
};
</script>
