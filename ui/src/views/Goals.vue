<template>
  <div class="container mt-4">
    <h2>My Goals</h2>

    <!-- Add / Edit Goal Form -->
    <div class="card p-3 mb-3">
      <h5>{{ editingGoalId ? "Edit Goal" : "Add New Goal" }}</h5>

      <div class="row g-2">
        <div class="col-md-3">
          <input
            v-model="form.title"
            class="form-control"
            placeholder="Goal Title (e.g. Lose 5kg)"
          />
        </div>

        <div class="col-md-3">
          <input
            v-model.number="form.target"
            type="number"
            min="1"
            class="form-control"
            placeholder="Target Value"
          />
        </div>

        <div class="col-md-3">
          <input
            v-model.number="form.current"
            type="number"
            min="0"
            class="form-control"
            placeholder="Current Progress"
          />
        </div>

        <div class="col-md-3">
          <div class="d-flex gap-2">
            <input
              v-model="form.dueDate"
              type="date"
              class="form-control"
            />
            <button class="btn btn-primary" @click="saveGoal">
              {{ editingGoalId ? "Update" : "Save" }}
            </button>
            <button v-if="editingGoalId" class="btn btn-secondary" @click="resetForm">
              Cancel
            </button>
          </div>
        </div>
      </div>

      <p v-if="error" class="text-danger mt-2">{{ error }}</p>
      <p v-if="success" class="text-success mt-2">{{ success }}</p>
    </div>

    <!-- Goals Table -->
    <table class="table table-bordered" v-if="goals.length">
      <thead class="table-light">
        <tr>
          <th>Title</th>
          <th>Target</th>
          <th>Current</th>
          <th>Due Date</th>
          <th width="160">Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="g in goals" :key="g.id">
          <td>{{ g.title }}</td>
          <td>{{ g.target }}</td>
          <td>{{ g.current }}</td>
          <td>{{ formatDate(g.dueDate) }}</td>
          <td>
            <button class="btn btn-sm btn-outline-primary me-2" @click="startEdit(g)">
              Edit
            </button>
            <button class="btn btn-sm btn-danger" @click="deleteGoal(g.id)">
              Delete
            </button>
          </td>
        </tr>
      </tbody>
    </table>

    <p v-else class="text-muted mt-3">You haven't set any goals yet.</p>
  </div>
</template>

<script>
import api from "../services/api";

export default {
  data() {
    return {
      goals: [],
      form: {
        title: "",
        target: "",
        current: "",
        dueDate: ""
      },
      editingGoalId: null,
      error: "",
      success: ""
    };
  },

  mounted() {
    this.loadGoals();
  },

  methods: {
    async loadGoals() {
      try {
        const res = await api.get("/goals");
        this.goals = res.data;
      } catch (err) {
        console.error(err);
        this.error = "Failed to load goals.";
      }
    },

    resetForm() {
      this.form = {
        title: "",
        target: "",
        current: "",
        dueDate: ""
      };
      this.editingGoalId = null;
      this.error = "";
      this.success = "";
    },

    async saveGoal() {
      this.error = "";
      this.success = "";

      if (!this.form.title || !this.form.target || !this.form.dueDate) {
        this.error = "Title, target and due date are required.";
        return;
      }

      const payload = {
        title: this.form.title,
        target: Number(this.form.target),
        current: this.form.current === "" ? 0 : Number(this.form.current),
        dueDate: this.form.dueDate
      };

      try {
        if (this.editingGoalId) {
          // update
          const res = await api.put(`/goals/${this.editingGoalId}`, payload);
          const idx = this.goals.findIndex(g => g.id === this.editingGoalId);
          if (idx !== -1) this.goals[idx] = res.data;
          this.success = "Goal updated.";
        } else {
          // create
          const res = await api.post("/goals", payload);
          this.goals.push(res.data);
          this.success = "Goal added.";
        }

        this.resetForm();
        this.success && (this.success = "Goal saved.");
      } catch (err) {
        console.error(err.response?.data || err.message);
        this.error =
          err.response?.data?.message || "Failed to save goal.";
      }
    },

    startEdit(goal) {
      this.editingGoalId = goal.id;
      this.form = {
        title: goal.title,
        target: goal.target,
        current: goal.current ?? 0,
        dueDate: goal.dueDate?.slice(0, 10) // yyyy-mm-dd
      };
      this.error = "";
      this.success = "";
    },

    async deleteGoal(id) {
      if (!confirm("Delete this goal?")) return;

      try {
        await api.delete(`/goals/${id}`);
        this.goals = this.goals.filter(g => g.id !== id);
      } catch (err) {
        console.error(err);
        alert("Failed to delete goal.");
      }
    },

    formatDate(d) {
      if (!d) return "";
      return new Date(d).toLocaleDateString();
    }
  }
};
</script>
