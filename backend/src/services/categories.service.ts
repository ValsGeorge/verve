import { CreateCategoryDto } from '@/dtos/categories.dto';
import { Categories } from '@/interfaces/categories.interface';
import categoryModel from '@/models/categories.model';
import { isEmpty } from '@utils/util';
import { Types } from 'mongoose';
import { HttpException } from '@exceptions/HttpException';
import userService from '@services/users.service';
import { User } from '@/interfaces/users.interface';
import { Boards } from '@/interfaces/boards.interface';
import boardService from '@services/boards.service';
import AccessService from './access.service';

class CategoryService {
  public categories = categoryModel;

  public userService = userService;

  public boardService = boardService;

  public async findAllCategory(): Promise<Categories[]> {
    const categories: Categories[] = await this.categories.find();
    return categories;
  }

  public async findCategoryById(categoryId: string): Promise<Categories> {
    if (isEmpty(categoryId)) throw new HttpException(400, 'Categories Id is empty');

    const findCategory: Categories = await this.categories.findOne({
      _id: categoryId,
    });
    if (!findCategory) throw new HttpException(404, 'Categories not found');

    return findCategory;
  }

  public async findAllCategoryByBoardId(boardId: string, userID: string): Promise<Categories[]> {
    if (isEmpty(userID)) throw new HttpException(400, 'User is empty');
    const user: User = await new userService().findUserById(userID);

    if (!user) throw new HttpException(404, 'User not found');

    const categories: Categories[] = await this.categories.find({ board: new Types.ObjectId(boardId) });
    return categories;
  }

  public async createCategory(categoryData: CreateCategoryDto, userID: string): Promise<Categories> {
    if (isEmpty(categoryData)) throw new HttpException(400, 'Categories data is empty');

    const user = await new userService().findUserById(userID);

    if (!user) throw new HttpException(404, 'User not found');

    const findBoard = await new AccessService().findBoardForMember(categoryData.board, userID);

    const maxOrderCategory: Categories = await this.categories.findOne().sort({
      order: -1,
    });

    const order = maxOrderCategory ? maxOrderCategory.order + 1 : 0;

    const creationValues = {
      name: categoryData.name,
      createdAt: new Date(),
      updatedAt: new Date(),
      order: order,
      user: user,
      board: findBoard,
    };

    const createCategoryData: Categories = await this.categories.create({
      ...creationValues,
    });

    return createCategoryData;
  }

  public async updateCategory(
    categoryId: string,
    categoryData: CreateCategoryDto,
    userId: string,
  ): Promise<Categories> {
    await new AccessService().findCategoryForMember(categoryId, userId);

    if (isEmpty(categoryData)) throw new HttpException(400, 'Categories data is empty');

    if (isEmpty(categoryId)) throw new HttpException(400, 'Categories Id is empty');

    if (isEmpty(categoryData.name)) throw new HttpException(400, 'Categories name is empty');

    const updateCategoryById: Categories = await this.categories.findByIdAndUpdate(
      categoryId,
      {
        ...categoryData,
        updatedAt: new Date(),
      },
      { new: true },
    );

    if (!updateCategoryById) throw new HttpException(409, 'Category not found');
    return updateCategoryById;
  }

  public async updateCategoriesOrders(categories: Categories[], userId: string): Promise<Categories[]> {
    if (!Array.isArray(categories)) throw new HttpException(400, 'Categories must be an array');
    if (!categories.every((category) => Number.isInteger(category?.order))) {
      throw new HttpException(400, 'Each category needs a whole-number order');
    }

    const access = new AccessService();
    await Promise.all(categories.map((category) => access.findCategoryForMember(category.id, userId)));

    await this.categories.bulkWrite(
      categories.map((category) => ({
        updateOne: { filter: { _id: category.id }, update: { $set: { order: category.order } } },
      })),
    );

    return categories;
  }

  public async deleteCategory(categoryId: string, userId: string): Promise<Categories> {
    await new AccessService().findCategoryForMember(categoryId, userId);
    const findCategory: Categories = await this.categories.findOne({
      _id: categoryId,
    });

    if (!findCategory) throw new HttpException(404, 'Categories not found');

    // before deleting the category, I have to update the order of the categories in the same board
    await this.categories.updateMany(
      { board: findCategory.board, order: { $gt: findCategory.order } },
      { $inc: { order: -1 } },
    );

    await (findCategory as any).remove();

    return findCategory;
  }
}

export default CategoryService;
