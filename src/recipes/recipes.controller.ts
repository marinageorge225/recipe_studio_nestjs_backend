import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';

import { RecipesService } from './recipes.service';
import { CreateRecipeDto } from './dto/create-recipe.dto';
import { UpdateRecipeDto } from './dto/update-recipe.dto';

@Controller('recipes')
export class RecipesController {
  constructor(private readonly recipesService: RecipesService) {}
  @Get()
  findAll(@Query('limit') limit?: string, @Query('skip') skip?: string) {
    return this.recipesService.findAll(Number(limit) || 30, Number(skip) || 0);
  }

  @Get('search')
  search(
    @Query('q')
    q: string,
  ) {
    return this.recipesService.search(q);
  }

  @Get('cuisine/search')
  searchCuisine(
    @Query('cuisine')
    cuisine: string,
  ) {
    return this.recipesService.findByCuisine(cuisine);
  }

  @Get('meal/search')
  searchMeal(
    @Query('meal')
    meal: string,
  ) {
    return this.recipesService.findByMealType(meal);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.recipesService.findOne(+id);
  }

  @Post()
  create(
    @Body()
    recipe: CreateRecipeDto,
  ) {
    return this.recipesService.create(recipe);
  }

  @Patch(':id')
  update(
    @Param('id')
    id: string,

    @Body()
    recipe: UpdateRecipeDto,
  ) {
    return this.recipesService.update(+id, recipe);
  }

  @Delete(':id')
  remove(
    @Param('id')
    id: string,
  ) {
    return this.recipesService.remove(+id);
  }

  @Post('import')
  importRecipes() {
    return this.recipesService.importRecipes();
  }

  @Post('egyptian')
  addEgyptianRecipes() {
    return this.recipesService.addEgyptianRecipes();
  }
}
