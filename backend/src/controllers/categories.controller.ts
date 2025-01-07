import { NextFunction, Response } from "express";
import { RequestWithUser } from "@interfaces/auth.interface";
import { Categories } from "@/interfaces/categories.interface";
import { HttpException } from "@exceptions/HttpException";
import CategoryService from "@/services/categories.service";
import { CreateCategoryDto } from "@/dtos/categories.dto";
import UserService from "@/services/users.service";

class CategoriesController {
    public categoryService = new CategoryService();
    public userService = new UserService();

    public getCategories = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const boardId: string = req.params.boardId;

            const findAllCategoriesData: Categories[] =
                await this.categoryService.findAllCategoryByBoardId(
                    boardId,
                    req.user.id
                );

            res.status(200).json(findAllCategoriesData);
        } catch (error) {
            next(error);
        }
    };

    public getCategoryById = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const categoryId: string = req.params.id;
            const findOneCategoryData: Categories =
                await this.categoryService.findCategoryById(categoryId);

            res.status(200).json(findOneCategoryData);
        } catch (error) {
            next(error);
        }
    };

    public createCategory = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const categoryData: CreateCategoryDto = req.body;

            const createCategoryData: Categories =
                await this.categoryService.createCategory(
                    categoryData,
                    req.user.id
                );

            res.status(201).json(createCategoryData);
        } catch (error) {
            next(error);
        }
    };

    public updateCategory = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const categoryId: string = req.params.id;
            const categoryData: CreateCategoryDto = req.body;
            const updateCategoryData: Categories =
                await this.categoryService.updateCategory(
                    categoryId,
                    categoryData
                );

            res.status(200).json(updateCategoryData);
        } catch (error) {
            next(error);
        }
    };

    public updateCategoryOrders = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const categoriesData: Categories[] = req.body;
            const updateCategoriesOrdersData: Categories[] =
                await this.categoryService.updateCategoriesOrders(
                    categoriesData
                );

            res.status(200).json(updateCategoriesOrdersData);
        } catch (error) {
            next(error);
        }
    };

    public deleteCategory = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const categoryId: string = req.params.id;
            const deleteCategoryData: Categories =
                await this.categoryService.deleteCategory(categoryId);

            res.status(200).json(deleteCategoryData);
        } catch (error) {
            next(error);
        }
    };
}

export default CategoriesController;
