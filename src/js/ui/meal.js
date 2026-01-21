export class Meal {
  constructor(meal) {
    this.id = meal.id;
    this.name = meal.name;
    this.image = meal.thumbnail || "";
    this.category = meal.category;
    this.area = meal.area;
    this.ingredients = meal.ingredients;
    this.instructions = meal.instructions;
    this.video = meal.youtube;
  }

  log(servings, latestNutrition) {
    const now = new Date();
    const calories = Math.round(latestNutrition.perServing.calories) * servings;
    const protein = Math.round(latestNutrition.perServing.protein) * servings;
    const carbs = Math.round(latestNutrition.perServing.carbs) * servings;
    const fat = Math.round(latestNutrition.perServing.fat) * servings;

    return {
      id: Date.now(),
      name: this.name,
      image: this.image ,
      servings,
      calories,
      protein,
      carbs,
      fat,
      time: now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      timeISO: now.toISOString(),
      type: "meal",
    };
  }
}
