import { Meal } from "./meal.js";
import { Product } from "./product.js";

export class Api {
  //  MEALS
  async getMeals({ category = "", area = "" } = {}) {
    let url = "";

    //  random
    if (!category && !area) {
      url = "https://nutriplan-api.vercel.app/api/meals/random?count=25";
    } else {
      url = "https://nutriplan-api.vercel.app/api/meals/filter?page=1&limit=25";

      if (category) {
        url += `&category=${category}`;
      }

      if (area) {
        url += `&area=${area}`;
      }
    }

    try {
      const res = await fetch(url);

      if (!res.ok) throw new Error(`Server error: ${res.status}`);

      const data = await res.json();
      const mealsArray = data.results || [];

      return mealsArray.map((meal) => new Meal(meal));
    } catch (err) {
      console.error("Error fetching meals:", err);
      return [];
    }
  }

  async getMealById(id) {
    try {
      const res = await fetch(
        `https://nutriplan-api.vercel.app/api/meals/${id}`,
      );

      if (!res.ok) {
        console.error("Meal API error:", res.status, id);
        return null;
      }

      const data = await res.json();

      if (!data || !data.result) {
        console.error("Invalid meal response:", data);
        return null;
      }

      return new Meal(data.result);
    } catch (err) {
      console.error("getMealById failed:", err);
      return null;
    }
  }

  async searchMeals(query) {
    if (!query) return [];

    const res = await fetch(
      `https://nutriplan-api.vercel.app/api/meals/search?q=${query}&page=1&limit=25`,
    );
    const data = await res.json();

    return data.results.map((meal) => new Meal(meal));
  }

  async getAreas() {
    const res = await fetch("https://nutriplan-api.vercel.app/api/meals/areas");
    const data = await res.json();
    return data.results;
  }

  async getCategories() {
    const res = await fetch(
      "https://nutriplan-api.vercel.app/api/meals/categories",
    );
    const data = await res.json();
    return data.results;
  }

// NUTRITION

  async analyzeNutrition(ingredients) {
    try {
      const res = await fetch(
        "https://nutriplan-api.vercel.app/api/nutrition/analyze",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": "HPEjK2J8JMt5UJHXv7vwAh3bf4QNgDnktkEEkzVI",
          },
          body: JSON.stringify(ingredients),
        },
      );

      if (!res.ok) {
        throw new Error("Failed to analyze nutrition");
      }

      return await res.json();
    } catch (error) {
      console.error("analyzeNutrition error:", error);
      throw error;
    }
  }

  //  PRODUCTS
  async getProducts(query, page = 1, limit = 24) {
    if (!query) return [];

    try {
      const res = await fetch(`https://nutriplan-api.vercel.app/api/products/search?q=${query}&page=${page}&limit=${limit}`);

      if (!res.ok) {
        console.error("Server error:", res.status);
        return [];
      }

      const data = await res.json();
      const products = data.results || [];

      return products.map((p) => new Product(p));
    } catch (err) {
      console.error("getProducts error:", err);
      return [];
    }
  }

  async getProductsByCategory(category) {
    try {
      const res = await fetch(`https://nutriplan-api.vercel.app/api/products/category/${category}`);

      if (!res.ok) {
        console.error("Category fetch error:", res.status);
        return [];
      }

      const data = await res.json();
      return data.results || [];
    } catch (err) {
      console.error("getProductsByCategory error:", err);
      return [];
    }
  }

  async getProductById(id) {
    const res = await fetch(
      `https://nutriplan-api.vercel.app/api/products/barcode/${id}`,
    );
    const data = await res.json();

    return new Product(data.result);
  }
}
