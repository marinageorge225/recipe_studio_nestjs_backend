import { IsArray, IsNumber, IsString } from 'class-validator';

export class CreateRecipeDto {
  @IsNumber()
  id: number;

  @IsString()
  name: string;

  @IsArray()
  ingredients: string[];

  @IsArray()
  instructions: string[];

  @IsNumber()
  prepTimeMinutes: number;

  @IsNumber()
  cookTimeMinutes: number;

  @IsNumber()
  servings: number;

  @IsString()
  difficulty: string;

  @IsString()
  cuisine: string;

  @IsNumber()
  caloriesPerServing: number;

  @IsArray()
  tags: string[];

  @IsNumber()
  userId: number;

  @IsString()
  image: string;

  @IsNumber()
  rating: number;

  @IsNumber()
  reviewCount: number;

  @IsArray()
  mealType: string[];
}
