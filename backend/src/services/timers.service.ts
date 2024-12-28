import { CreateTimerDto } from "@/dtos/timers.dto";
import { HttpException } from "@/exceptions/HttpException";
import { Timer } from "@/interfaces/timers.interface";
import timerModel from "@/models/timers.model";
import { isEmpty } from "@/utils/util";
import userService from "@services/users.service";
import { User } from "@/interfaces/users.interface";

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

        const findTimer: Timer = await this.timers.findOne({
            user: userId,
            board: boardId,
        });

        if (!findTimer) throw new HttpException(409, "Timer not found");

        return findTimer;
    }

    public async createTimer(
        timerData: CreateTimerDto,
        userID: string
    ): Promise<Timer> {
        if (isEmpty(timerData))
            throw new HttpException(400, "Timer data is empty");

        const user: User = await new userService().findUserById(userID);
        if (!user) throw new HttpException(409, "User not found");

        const creationValues = {
            ...timerData,
            user: user,
        };
        const createTimerData: Timer = await this.timers.create({
            ...creationValues,
        });

        return createTimerData;
    }

    public async updateTimer(
        timerId: string,
        timerData: CreateTimerDto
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
}

export default TimerService;
