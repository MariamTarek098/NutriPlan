export class Product {
  constructor(product) {
    this.barcode = product.barcode || "";
    this.name = product.name || "Unknown Product";
    this.brand = product.brand || "Unknown Brand";
    this.image =
      product.image || "https://via.placeholder.com/300x300?text=No+Image";

    this.nutritionGrade = product.nutritionGrade || "";
    this.novaGroup = product.novaGroup || "";

    const n = product.nutrients || {};

    this.calories = n.calories ?? 0;
    this.fat = n.fat ?? 0;
    this.carbs = n.carbs ?? 0;
    this.protein = n.protein ?? 0;
    this.sugar = n.sugar ?? 0;
    this.fiber = n.fiber ?? 0;
    this.sodium = n.sodium ?? 0;

    this.saturatedFat = (this.fat * 0.3).toFixed(1); 
    this.salt = +(this.sodium * 2.5).toFixed(2);
  }
}
