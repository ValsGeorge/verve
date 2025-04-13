import { CreateCategoryDto } from "@/dtos/categories.dto";
import { Categories } from "@/interfaces/categories.interface";
import categoryModel from "@/models/categories.model";
import { isEmpty } from "@utils/util";
import { Types } from "mongoose";
import { HttpException } from "@exceptions/HttpException";
import userService from "@services/users.service";
import { User } from "@/interfaces/users.interface";
import { Boards } from "@/interfaces/boards.interface";
import BoardService from "./boards.service";
import boardsService from "./boards.service";

class CategoryService {
    public categories = categoryModel;

    public userService = userService;

    public boardService = BoardService;

    public async findAllCategory(): Promise<Categories[]> {
        const categories: Categories[] = await this.categories.find();
        return categories;
    }

    public async findCategoryById(categoryId: string): Promise<Categories> {
        console.log("categoryId:", categoryId);
        console.log("typeof categoryId:", typeof categoryId);
        console.log("isEmpty(categoryId):", isEmpty(categoryId));
        if (isEmpty(categoryId))
            throw new HttpException(400, "Categories Id is empty");

        const findCategory: Categories = await this.categories.findOne({
            _id: categoryId,
        });
        if (!findCategory) throw new HttpException(404, "Categories not found");

        return findCategory;
    }

    public async findAllCategoryByBoardId(
        boardId: string,
        userID: string
    ): Promise<Categories[]> {
        if (isEmpty(userID)) throw new HttpException(400, "User is empty");
        const user: User = await new userService().findUserById(userID);

        if (!user) throw new HttpException(404, "User not found");
        // search in the board members if the user is a member of the board
        const board: Boards = await new boardsService().findBoardById(boardId);
        if (board.members.some((member) => member.id.toString() === userID)) {
            const categories: Categories[] = await this.categories.find({
                board: new Types.ObjectId(boardId),
                members: { $in: [new Types.ObjectId(userID)] },
            });
            return categories;
        }
    }

    public async createCategory(
        categoryData: CreateCategoryDto,
        userID: string
    ): Promise<Categories> {
        if (isEmpty(categoryData))
            throw new HttpException(400, "Categories data is empty");

        const user = await new userService().findUserById(userID);

        if (!user) throw new HttpException(404, "User not found");

        const findBoard: Boards = await new this.boardService().findBoardById(
            categoryData.board
        );

        if (!findBoard) throw new HttpException(404, "Board not found");

        const maxOrderCategory: Categories = await this.categories
            .findOne()
            .sort({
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
        categoryData: CreateCategoryDto
    ): Promise<Categories> {
        if (isEmpty(categoryData))
            throw new HttpException(400, "Categories data is empty");

        if (isEmpty(categoryId))
            throw new HttpException(400, "Categories Id is empty");

        if (isEmpty(categoryData.name))
            throw new HttpException(400, "Categories name is empty");

        const updateCategoryById: Categories =
            await this.categories.findByIdAndUpdate(
                categoryId,
                {
                    ...categoryData,
                    updatedAt: new Date(),
                },
                { new: true }
            );

        if (!updateCategoryById)
            throw new HttpException(409, "Category not found");
        return updateCategoryById;
    }

    public async updateCategoriesOrders(
        categories: Categories[]
    ): Promise<Categories[]> {
        categories.forEach(async (category: Categories) => {
            await this.categories.findByIdAndUpdate(category.id, {
                order: category.order,
            });
        });

        return categories;
    }

    public async deleteCategory(categoryId: string): Promise<Categories> {
        const findCategory: Categories = await this.categories.findOne({
            _id: categoryId,
        });

        if (!findCategory) throw new HttpException(404, "Categories not found");

        // before deleting the category, I have to update the order of the categories in the same board
        await this.categories.updateMany(
            { board: findCategory.board, order: { $gt: findCategory.order } },
            { $inc: { order: -1 } }
        );

        await (findCategory as any).remove();

        return findCategory;
    }
}

export default CategoryService;
