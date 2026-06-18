import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type RecipeDocument = Recipe & Document;

@Schema()
export class Recipe {
  @Prop({ unique: true, required: true })
  id: number;

  @Prop()
  name: string;

  @Prop([String])
  ingredients: string[];

  @Prop([String])
  instructions: string[];

  @Prop()
  prepTimeMinutes: number;

  @Prop()
  cookTimeMinutes: number;

  @Prop()
  servings: number;

  @Prop()
  difficulty: string;

  @Prop()
  cuisine: string;

  @Prop()
  caloriesPerServing: number;

  @Prop([String])
  tags: string[];

  @Prop()
  userId: number;

  @Prop()
  image: string;

  @Prop()
  rating: number;

  @Prop()
  reviewCount: number;

  @Prop([String])
  mealType: string[];
}

export const RecipeSchema = SchemaFactory.createForClass(Recipe);
