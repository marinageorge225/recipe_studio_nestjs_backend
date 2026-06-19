import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { RecipesService } from './recipes.service';
import { Recipe } from './schemas/recipe.schema';

describe('RecipesService', () => {
  let service: RecipesService;

  const mockRecipe = {
    id: 1,
    name: 'Test Recipe',
    ingredients: ['a'],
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

  const mockRecipeModel = {
    create: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    findOneAndUpdate: jest.fn(),
    findOneAndDelete: jest.fn(),
    insertMany: jest.fn(),
    countDocuments: jest.fn(), // NEW
  };
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RecipesService,
        {
          provide: getModelToken(Recipe.name),
          useValue: mockRecipeModel,
        },
      ],
    }).compile();

    service = module.get<RecipesService>(RecipesService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a recipe when id does not already exist', async () => {
      mockRecipeModel.findOne.mockResolvedValue(null);
      mockRecipeModel.create.mockResolvedValue(mockRecipe);

      const result = await service.create(mockRecipe as any);

      expect(mockRecipeModel.findOne).toHaveBeenCalledWith({ id: 1 });
      expect(mockRecipeModel.create).toHaveBeenCalledWith(mockRecipe);
      expect(result).toEqual(mockRecipe);
    });

    it('should throw ConflictException when id already exists', async () => {
      mockRecipeModel.findOne.mockResolvedValue(mockRecipe);

      await expect(service.create(mockRecipe as any)).rejects.toThrow(
        ConflictException,
      );
      expect(mockRecipeModel.create).not.toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return paginated recipes', async () => {
      const limitMock = jest.fn().mockResolvedValue([mockRecipe]);
      const skipMock = jest.fn().mockReturnValue({ limit: limitMock });
      mockRecipeModel.find.mockReturnValue({ skip: skipMock });
      mockRecipeModel.countDocuments.mockResolvedValue(1);

      const result = await service.findAll(30, 0);

      expect(mockRecipeModel.find).toHaveBeenCalled();
      expect(skipMock).toHaveBeenCalledWith(0);
      expect(limitMock).toHaveBeenCalledWith(30);
      expect(result).toEqual({
        recipes: [mockRecipe],
        total: 1,
        skip: 0,
        limit: 30,
      });
    });
  });
  describe('findOne', () => {
    it('should return a recipe when found', async () => {
      mockRecipeModel.findOne.mockResolvedValue(mockRecipe);

      const result = await service.findOne(1);

      expect(mockRecipeModel.findOne).toHaveBeenCalledWith({ id: 1 });
      expect(result).toEqual(mockRecipe);
    });

    it('should throw NotFoundException when not found', async () => {
      mockRecipeModel.findOne.mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should return the updated recipe when found', async () => {
      const updated = { ...mockRecipe, name: 'Updated' };
      mockRecipeModel.findOneAndUpdate.mockResolvedValue(updated);

      const result = await service.update(1, { name: 'Updated' } as any);

      expect(mockRecipeModel.findOneAndUpdate).toHaveBeenCalledWith(
        { id: 1 },
        { name: 'Updated' },
        { new: true },
      );
      expect(result).toEqual(updated);
    });

    it('should throw NotFoundException when not found', async () => {
      mockRecipeModel.findOneAndUpdate.mockResolvedValue(null);

      await expect(
        service.update(999, { name: 'Updated' } as any),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should return the removed recipe when found', async () => {
      mockRecipeModel.findOneAndDelete.mockResolvedValue(mockRecipe);

      const result = await service.remove(1);

      expect(mockRecipeModel.findOneAndDelete).toHaveBeenCalledWith({ id: 1 });
      expect(result).toEqual(mockRecipe);
    });

    it('should throw NotFoundException when not found', async () => {
      mockRecipeModel.findOneAndDelete.mockResolvedValue(null);

      await expect(service.remove(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('findByCuisine', () => {
    it('should query by cuisine', () => {
      mockRecipeModel.find.mockReturnValue([mockRecipe]);

      const result = service.findByCuisine('Test');

      expect(mockRecipeModel.find).toHaveBeenCalledWith({ cuisine: 'Test' });
      expect(result).toEqual([mockRecipe]);
    });
  });

  describe('findByMealType', () => {
    it('should query by mealType', () => {
      mockRecipeModel.find.mockReturnValue([mockRecipe]);

      const result = service.findByMealType('Dinner');

      expect(mockRecipeModel.find).toHaveBeenCalledWith({
        mealType: 'Dinner',
      });
      expect(result).toEqual([mockRecipe]);
    });
  });

  describe('search', () => {
    it('should query name and cuisine with a case-insensitive regex', () => {
      mockRecipeModel.find.mockReturnValue([mockRecipe]);

      const result = service.search('test');

      expect(mockRecipeModel.find).toHaveBeenCalledWith({
        $or: [{ name: /test/i }, { cuisine: /test/i }],
      });
      expect(result).toEqual([mockRecipe]);
    });
  });

  describe('addEgyptianRecipes', () => {
    it('should insert the recipe when it does not already exist', async () => {
      mockRecipeModel.find.mockResolvedValue([]); // no existing ids
      mockRecipeModel.insertMany.mockResolvedValue([{ id: 1001 }]);

      const result = await service.addEgyptianRecipes();

      expect(mockRecipeModel.insertMany).toHaveBeenCalled();
      expect(result.message).toBe('Egyptian recipes added');
      expect(result.inserted).toBe(1);
      expect(result.skipped).toBe(0);
    });

    it('should skip insertion when the recipe already exists', async () => {
      mockRecipeModel.find.mockResolvedValue([{ id: 1001 }]); // already exists
      mockRecipeModel.insertMany.mockResolvedValue([]);

      const result = await service.addEgyptianRecipes();

      expect(mockRecipeModel.insertMany).not.toHaveBeenCalled();
      expect(result.inserted).toBe(0);
      expect(result.skipped).toBe(1);
    });
  });
});
