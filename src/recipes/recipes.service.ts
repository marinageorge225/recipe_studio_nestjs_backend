import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import axios from 'axios';

import { Recipe, RecipeDocument } from './schemas/recipe.schema';
import { CreateRecipeDto } from './dto/create-recipe.dto';
import { UpdateRecipeDto } from './dto/update-recipe.dto';

@Injectable()
export class RecipesService {
  constructor(
    @InjectModel(Recipe.name)
    private recipeModel: Model<RecipeDocument>,
  ) {}

  async create(recipe: CreateRecipeDto) {
    const exists = await this.recipeModel.findOne({ id: recipe.id });
    if (exists) {
      throw new ConflictException(`Recipe with id ${recipe.id} already exists`);
    }
    return this.recipeModel.create(recipe);
  }

  async findAll(limit = 30, skip = 0) {
    const recipes = await this.recipeModel.find().skip(skip).limit(limit);
    const total = await this.recipeModel.countDocuments();

    return {
      recipes,
      total,
      skip,
      limit,
    };
  }

  async findOne(id: number) {
    const recipe = await this.recipeModel.findOne({ id });
    if (!recipe) {
      throw new NotFoundException(`Recipe with id ${id} not found`);
    }
    return recipe;
  }

  async update(id: number, recipe: UpdateRecipeDto) {
    const updated = await this.recipeModel.findOneAndUpdate({ id }, recipe, {
      new: true,
    });
    if (!updated) {
      throw new NotFoundException(`Recipe with id ${id} not found`);
    }
    return updated;
  }

  async remove(id: number) {
    const removed = await this.recipeModel.findOneAndDelete({ id });
    if (!removed) {
      throw new NotFoundException(`Recipe with id ${id} not found`);
    }
    return removed;
  }

  findByCuisine(cuisine: string) {
    return this.recipeModel.find({ cuisine });
  }

  findByMealType(meal: string) {
    return this.recipeModel.find({ mealType: meal });
  }

  // NEW: matches the test in recipes.service.spec.ts, which expected this
  // method to already exist.
  search(term: string) {
    const regex = new RegExp(term, 'i');
    return this.recipeModel.find({
      $or: [{ name: regex }, { cuisine: regex }],
    });
  }

  private async bulkInsertIfNotExists(recipes: any[]) {
    const ids = recipes.map((r) => r.id);

    const existing = await this.recipeModel.find({
      id: { $in: ids },
    });
    const existingIds = new Set(existing.map((r) => r.id));

    const toInsert = recipes.filter((r) => !existingIds.has(r.id));

    if (toInsert.length > 0) {
      await this.recipeModel.insertMany(toInsert);
    }

    return {
      requested: recipes.length,
      inserted: toInsert.length,
      skipped: recipes.length - toInsert.length,
    };
  }

  async importRecipes() {
    const response = await axios.get('https://dummyjson.com/recipes');
    const recipes = response.data.recipes;

    const result = await this.bulkInsertIfNotExists(recipes);

    return {
      message: 'Imported',
      ...result,
    };
  }

  async addEgyptianRecipes() {
    const egyptian = [
      {
        id: 1001,
        name: 'Koshari',
        ingredients: [
          'Rice',
          'Lentils',
          'Macaroni',
          'Chickpeas',
          'Tomato Sauce',
          'Fried Onions',
        ],
        instructions: [
          'Cook rice',
          'Cook lentils',
          'Boil pasta',
          'Prepare sauce',
          'Mix',
          'Top with onions',
        ],
        prepTimeMinutes: 25,
        cookTimeMinutes: 35,
        servings: 4,
        difficulty: 'Medium',
        cuisine: 'Egyptian',
        caloriesPerServing: 550,
        tags: ['Traditional'],
        userId: 200,
        image:
          'https://www.chocolatesandchai.com/wp-content/uploads/2023/02/Egyptian-Koshari-Featured.jpg',
        rating: 4.9,
        reviewCount: 250,
        mealType: ['Lunch', 'Dinner'],
      },
    ];

    const result = await this.bulkInsertIfNotExists(egyptian);

    return {
      message: 'Egyptian recipes added',
      ...result,
    };
  }
}
