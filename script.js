const el = (id) => document.getElementById(id);
const load = (key) => JSON.parse(localStorage.getItem(key)) || [];
const save = (key, data) => localStorage.setItem(key, JSON.stringify(data));

let workouts = load("workouts");
let foods = load("foods");
let editingWorkout = null;
let editingFood = null;
const today = new Date().toLocaleDateString();
const fields = ["date", "exercise", "sets", "reps", "weight"];

// Name screen and greeting
function showScreen() {
  const name = localStorage.getItem("name");
  el("welcome").hidden = Boolean(name);
  el("app").hidden = !name;
  el("greeting").textContent = `Hello, ${name}!`;
}

el("name-form").addEventListener("submit", (event) => {
  event.preventDefault();
  localStorage.setItem("name", el("name").value.trim());
  showScreen();
});

el("change-name").onclick = () => {
  localStorage.removeItem("name");
  el("name-form").reset();
  showScreen();
};

// Makes one list row with Edit and Delete buttons
function addRow(listId, label, onEdit, onDelete) {
  const item = document.createElement("li");
  const text = document.createElement("span");
  text.textContent = label;
  item.append(text);
  [["Edit", onEdit], ["Delete", onDelete]].forEach(([name, action]) => {
    const button = document.createElement("button");
    button.textContent = name;
    button.onclick = action;
    item.append(button);
  });
  el(listId).append(item);
}

function resetForm(formId, label) {
  el(formId).reset();
  el(formId).querySelector("button").textContent = label;
}

function startEdit(formId) {
  el(formId).querySelector("button").textContent = "Save changes";
  el(formId).scrollIntoView();
}

function showWorkouts() {
  el("list").innerHTML = "";
  let volume = 0;
  workouts.forEach((w, index) => {
    volume += w.sets * w.reps * w.weight;
    addRow("list", `${w.date}: ${w.exercise}, ${w.sets} x ${w.reps} at ${w.weight} kg`,
      () => {
        editingWorkout = index;
        fields.forEach((key) => (el(key).value = w[key]));
        startEdit("form");
      },
      () => {
        workouts.splice(index, 1);
        editingWorkout = null;
        resetForm("form", "Add workout");
        save("workouts", workouts);
        showWorkouts();
      });
  });
  el("total").textContent = `Total weight lifted: ${volume} kg`;
}

function showFoods() {
  el("food-list").innerHTML = "";
  let sum = 0;
  foods.forEach((f, index) => {
    if (f.date !== today) return; // only today's food
    sum += f.calories;
    addRow("food-list", `${f.name}: ${f.calories} kcal`,
      () => {
        editingFood = index;
        el("food").value = f.name;
        el("calories").value = f.calories;
        startEdit("food-form");
      },
      () => {
        foods.splice(index, 1);
        editingFood = null;
        resetForm("food-form", "Add food");
        save("foods", foods);
        showFoods();
      });
  });
  const goal = el("goal").value;
  el("calorie-total").textContent = goal
    ? `Calories had today: ${sum} of ${goal} kcal`
    : `Calories had today: ${sum} kcal`;
}

el("form").addEventListener("submit", (event) => {
  event.preventDefault();
  const workout = {
    date: el("date").value,
    exercise: el("exercise").value,
    sets: Number(el("sets").value),
    reps: Number(el("reps").value),
    weight: Number(el("weight").value)
  };
  if (editingWorkout === null) workouts.push(workout);
  else workouts[editingWorkout] = workout;
  editingWorkout = null;
  save("workouts", workouts);
  resetForm("form", "Add workout");
  showWorkouts();
});

el("food-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const food = { date: today, name: el("food").value, calories: Number(el("calories").value) };
  if (editingFood === null) foods.push(food);
  else foods[editingFood] = food;
  editingFood = null;
  save("foods", foods);
  resetForm("food-form", "Add food");
  showFoods();
});

el("goal").value = localStorage.getItem("goal") || "";
el("goal").addEventListener("input", () => {
  localStorage.setItem("goal", el("goal").value);
  showFoods();
});

showScreen();
showWorkouts();
showFoods();