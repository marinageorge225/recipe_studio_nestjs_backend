import { Test, TestingModule } from '@nestjs/testing';
import { RecipesController } from './recipes.controller';
import { RecipesService } from './recipes.service';
import { CreateRecipeDto } from './dto/create-recipe.dto';

describe('RecipesController', () => {
  let controller: RecipesController;
  let service: RecipesService;

  const mockRecipe = {
    id: 1,
    name: 'Test Recipe',
    ingredients: ['a', 'b'],
    instructions: ['step 1'],
    prepTimeMinutes: 10,
    cookTimeMinutes: 20,
    servings: 2,
    difficulty: 'Easy',
    cuisine: 'Test',
    caloriesPerServing: 100,
    tags: ['test'],
    userId: 1,
    image: '',
    rating: 4.5,
    reviewCount: 1,
    mealType: ['Dinner'],
  };

  const mockRecipesService = {
    findAll: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
    findByCuisine: jest.fn(),
    findByMealType: jest.fn(),
    search: jest.fn(),
    importRecipes: jest.fn(),
    addEgyptianRecipes: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RecipesController],
      providers: [
        {
          provide: RecipesService,
          useValue: mockRecipesService,
        },
      ],
    }).compile();

    controller = module.get<RecipesController>(RecipesController);
    service = module.get<RecipesService>(RecipesService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should call service.findAll and return its result', async () => {
      mockRecipesService.findAll.mockResolvedValue([mockRecipe]);

      const result = await controller.findAll();

      expect(service.findAll).toHaveBeenCalled();
      expect(result).toEqual([mockRecipe]);
    });
  });

  describe('findOne', () => {
    it('should call service.findOne with a numeric id', async () => {
      mockRecipesService.findOne.mockResolvedValue(mockRecipe);

      const result = await controller.findOne('1');

      expect(service.findOne).toHaveBeenCalledWith(1);
      expect(result).toEqual(mockRecipe);
    });
  });

  describe('create', () => {
    it('should call service.create with the recipe dto', async () => {
      mockRecipesService.create.mockResolvedValue(mockRecipe);
      const dto = mockRecipe as CreateRecipeDto;

      const result = await controller.create(dto);

      expect(service.create).toHaveBeenCalledWith(dto);
      expect(result).toEqual(mockRecipe);
    });
  });

  describe('update', () => {
    it('should call service.update with numeric id and dto', async () => {
      const updateDto = { name: 'Updated Name' };
      mockRecipesService.update.mockResolvedValue({
        ...mockRecipe,
        ...updateDto,
      });

      const result = await controller.update('1', updateDto);

      expect(service.update).toHaveBeenCalledWith(1, updateDto);
      expect(result.name).toBe('Updated Name');
    });
  });

  describe('remove', () => {
    it('should call service.remove with a numeric id', async () => {
      mockRecipesService.remove.mockResolvedValue(mockRecipe);

      const result = await controller.remove('1');

      expect(service.remove).toHaveBeenCalledWith(1);
      expect(result).toEqual(mockRecipe);
    });
  });

  describe('searchCuisine', () => {
    it('should call service.findByCuisine with the query value', async () => {
      mockRecipesService.findByCuisine.mockResolvedValue([mockRecipe]);

      const result = await controller.searchCuisine('Egyptian');

      expect(service.findByCuisine).toHaveBeenCalledWith('Egyptian');
      expect(result).toEqual([mockRecipe]);
    });
  });

  describe('searchMeal', () => {
    it('should call service.findByMealType with the query value', async () => {
      mockRecipesService.findByMealType.mockResolvedValue([mockRecipe]);

      const result = await controller.searchMeal('Dinner');

      expect(service.findByMealType).toHaveBeenCalledWith('Dinner');
      expect(result).toEqual([mockRecipe]);
    });
  });

  describe('importRecipes', () => {
    it('should call service.importRecipes', async () => {
      mockRecipesService.importRecipes.mockResolvedValue({
        message: 'Imported',
        requested: 5,
        inserted: 5,
        skipped: 0,
      });

      const result = await controller.importRecipes();

      expect(service.importRecipes).toHaveBeenCalled();
      expect(result.message).toBe('Imported');
    });
  });

  describe('addEgyptianRecipes', () => {
    it('should call service.addEgyptianRecipes', async () => {
      mockRecipesService.addEgyptianRecipes.mockResolvedValue({
        message: 'Egyptian recipes added',
        requested: 1,
        inserted: 1,
        skipped: 0,
      });

      const result = await controller.addEgyptianRecipes();

      expect(service.addEgyptianRecipes).toHaveBeenCalled();
      expect(result.message).toBe('Egyptian recipes added');
    });
  });
});
