import {
    CreatePersonalTimerDto,
    CreateBoardTimerDto,
    UpdatePersonalTimerDto,
    UpdateBoardTimerDto,
} from "@/dtos/timers.dto";
import { HttpException } from "@/exceptions/HttpException";
import { Timer } from "@/interfaces/timers.interface";
import timerModel from "@/models/timers.model";
import { isEmpty } from "@/utils/util";
import userService from "@services/users.service";
import { User } from "@/interfaces/users.interface";
import boardsService from "./boards.service";

class TimerService {
    public timers = timerModel;

    public userService = userService;

    public async findAllTimer(userID: string): Promise<Timer> {
        const user: User = await new userService().findUserById(userID);
        if (!user) throw new HttpException(409, "User not found");

        const findTimer: Timer = await this.timers.findOne({ user: user });

        if (!findTimer) throw new HttpException(409, "Timer not found");

        return findTimer;
    }

    public async findTimerById(timerId: string): Promise<Timer> {
        if (isEmpty(timerId)) throw new HttpException(400, "TimerId is empty");

        const findTimer: Timer = await this.timers.findOne({ _id: timerId });
        if (!findTimer) throw new HttpException(409, "Timer not found");

        return findTimer;
    }

    public async findTimerByUserIdAndBoardId(
        userId: string,
        boardId: string
    ): Promise<Timer> {
        if (isEmpty(userId)) throw new HttpException(400, "UserId is empty");

        if (isEmpty(boardId)) throw new HttpException(400, "BoardId is empty");

        const user = await new userService().findUserById(userId);
        if (!user) throw new HttpException(409, "User not found");

        const board = await new boardsService().findBoardById(boardId);
        if (!board) throw new HttpException(409, "Board not found");

        if (!board.members.some((member) => member.id.toString() === userId)) {
            throw new HttpException(409, "User is not a member of the board");
        }

        const findTimer: Timer = await this.timers.findOne({
            user: user,
            board: board,
        });

        if (!findTimer) throw new HttpException(409, "Timer not found");

        return findTimer;
    }

    public async findPersonalTimerByUserId(userId: string): Promise<Timer> {
        const user = await new userService().findUserById(userId);
        if (!user) throw new HttpException(409, "User not found");

        const findTimer: Timer = await this.timers.findOne({
            user: user,
        });
        console.log("findTimer: ", findTimer);
        if (!findTimer) throw new HttpException(409, "Timer not found");

        return findTimer;
    }

    public async findBoardTimerByBoardId(boardId: string): Promise<Timer> {
        const board = await new boardsService().findBoardById(boardId);
        if (!board) throw new HttpException(409, "Board not found");

        const findTimer: Timer = await this.timers.findOne({ board: board });
        if (!findTimer) throw new HttpException(409, "Timer not found");

        return findTimer;
    }

    public async createTimer(
        timerData: CreatePersonalTimerDto | CreateBoardTimerDto,
        userID: string
    ): Promise<Timer> {
        try {
            if (isEmpty(timerData)) {
                throw new HttpException(400, "Timer data is empty");
            }

            const user: User = await new userService().findUserById(userID);
            if (!user) {
                throw new HttpException(409, "User not found");
            }

            const creationValues = {
                ...timerData,
                user: user,
            };

            const createTimerData: Timer = await this.timers.create({
                ...creationValues,
            });

            return createTimerData;
        } catch (error) {
            if (error instanceof HttpException) {
                throw error;
            }
            throw new HttpException(
                500,
                "An error occurred while creating timer"
            );
        }
    }

    public async updatePersonalTimer(
        timerId: string,
        timerData: UpdatePersonalTimerDto
    ): Promise<Timer> {
        if (isEmpty(timerData))
            throw new HttpException(400, "Timer data is empty");

        const findTimer: Timer = await this.timers.findOne({ _id: timerId });
        if (!findTimer) throw new HttpException(409, "Timer not found");

        await this.timers.findByIdAndUpdate(timerId, timerData);

        return findTimer;
    }

    public async updateBoardTimer(
        timerId: string,
        timerData: UpdateBoardTimerDto
    ): Promise<Timer> {
        if (isEmpty(timerData))
            throw new HttpException(400, "Timer data is empty");

        const findTimer: Timer = await this.timers.findOne({ _id: timerId });
        if (!findTimer) throw new HttpException(409, "Timer not found");

        await this.timers.findByIdAndUpdate(timerId, timerData);

        return findTimer;
    }

    public async deleteTimer(timerId: string): Promise<Timer> {
        const findTimer: Timer = await this.timers.findOne({ _id: timerId });
        if (!findTimer) throw new HttpException(409, "Timer not found");

        await this.timers.findByIdAndDelete(timerId);

        return findTimer;
    }

    public async findTimerByBoardId(boardId: string): Promise<Timer> {
        const timer = await this.timers.findOne({ board: boardId });
        if (!timer) throw new HttpException(404, "Timer not found");
        return timer;
    }

    public async findPersonalTimer(userId: string): Promise<Timer> {
        const user = await new userService().findUserById(userId);
        if (!user) throw new HttpException(409, "User not found");

        const findTimer: Timer = await this.timers.findOne({
            user: user,
            board: null,
        });

        return findTimer;
    }
}

export default TimerService;
