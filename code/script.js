const get = (id) => document.getElementById(id).value;
const load = (key) => JSON.parse(localStorage.getItem(key)) || [];
const save = (key, data) => localStorage.setItem(key, JSON.stringify(data));

let workouts = load("workouts");
let foods = load("foods");
const today = new Date().toLocaleDateString();

// Makes one list row with a Delete button
function addRow(listId, label, onDelete) {
  const item = document.createElement("li");
  const text = document.createElement("span");
  const button = document.createElement("button");
  text.textContent = label;
  button.textContent = "Delete";
  button.onclick = onDelete;
  item.append(text, button);
  document.getElementById(listId).append(item);
}

function showWorkouts() {
  document.getElementById("list").innerHTML = "";
  let volume = 0;

  workouts.forEach((w, index) => {
    volume += w.sets * w.reps * w.weight;
    addRow("list", `${w.date}: ${w.exercise}, ${w.sets} x ${w.reps} at ${w.weight} kg`, () => {
      workouts.splice(index, 1);
      save("workouts", workouts);
      showWorkouts();
    });
  });

  document.getElementById("total").textContent = `Total weight lifted: ${volume} kg`;
}

function showFoods() {
  document.getElementById("food-list").innerHTML = "";
  let sum = 0;

  foods.forEach((f, index) => {
    if (f.date !== today) return; // only today's food
    sum += f.calories;
    addRow("food-list", `${f.name}: ${f.calories} kcal`, () => {
      foods.splice(index, 1);
      save("foods", foods);
      showFoods();
    });
  });

  document.getElementById("calorie-total").textContent = `Calories had today: ${sum} kcal`;
}

document.getElementById("form").addEventListener("submit", (event) => {
  event.preventDefault();
  workouts.push({
    date: get("date"),
    exercise: get("exercise"),
    sets: Number(get("sets")),
    reps: Number(get("reps")),
    weight: Number(get("weight"))
  });
  save("workouts", workouts);
  showWorkouts();
  event.target.reset();
});

document.getElementById("food-form").addEventListener("submit", (event) => {
  event.preventDefault();
  foods.push({ date: today, name: get("food"), calories: Number(get("calories")) });
  save("foods", foods);
  showFoods();
  event.target.reset();
});

showWorkouts();
showFoods();