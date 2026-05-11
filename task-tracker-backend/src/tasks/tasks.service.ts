import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TaskPriority } from '../common/enums/task-priority.enum';
import { TaskStatus } from '../common/enums/task-status.enum';
import { CreateTaskDto } from './dto/create-task.dto';
import { QueryTaskDto } from './dto/query-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { Task } from './task.entity';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private readonly tasksRepository: Repository<Task>,
  ) {}

  async create(userId: number, dto: CreateTaskDto): Promise<Task> {
    const parsedDueDate = this.parseDueDate(dto.dueDate);
    const task = this.tasksRepository.create({
      ...dto,
      description: dto.description?.trim() || '',
      dueDate: parsedDueDate,
      userId,
    });

    return this.tasksRepository.save(task);
  }

  async findAll(userId: number, query: QueryTaskDto): Promise<Task[]> {
    const qb = this.tasksRepository
      .createQueryBuilder('task')
      .where('task.userId = :userId', { userId });

    if (query.search) {
      qb.andWhere('(task.title ILIKE :search OR task.description ILIKE :search)', {
        search: `%${query.search}%`,
      });
    }

    if (query.priority) {
      qb.andWhere('task.priority = :priority', { priority: query.priority });
    }

    if (query.status) {
      qb.andWhere('task.status = :status', { status: query.status });
    }

    const sortByMap: Record<string, string> = {
      dueDate: 'task.dueDate',
      createdAt: 'task.createdAt',
      priority: `CASE
        WHEN task.priority = '${TaskPriority.HIGH}' THEN 1
        WHEN task.priority = '${TaskPriority.MEDIUM}' THEN 2
        WHEN task.priority = '${TaskPriority.LOW}' THEN 3
      END`,
    };

    const sortBy = query.sortBy || 'createdAt';
    const sortOrder = query.sortOrder || 'DESC';

    qb.orderBy(sortByMap[sortBy], sortOrder as 'ASC' | 'DESC');

    return qb.getMany();
  }

  async findOne(userId: number, id: number): Promise<Task> {
    const task = await this.tasksRepository.findOne({ where: { id, userId } });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    return task;
  }

  async update(userId: number, id: number, dto: UpdateTaskDto): Promise<Task> {
    const task = await this.findOne(userId, id);
    const parsedDueDate = dto.dueDate ? this.parseDueDate(dto.dueDate) : task.dueDate;

    Object.assign(task, {
      ...dto,
      dueDate: parsedDueDate,
    });

    return this.tasksRepository.save(task);
  }

  async remove(userId: number, id: number): Promise<{ message: string }> {
    const task = await this.findOne(userId, id);
    await this.tasksRepository.remove(task);
    return { message: 'Task deleted successfully' };
  }

  async getDashboardStats(userId: number) {
    const [total, completed, pending, highPriority] = await Promise.all([
      this.tasksRepository.count({ where: { userId } }),
      this.tasksRepository.count({ where: { userId, status: TaskStatus.DONE } }),
      this.tasksRepository.count({ where: { userId, status: TaskStatus.TODO } }),
      this.tasksRepository.count({ where: { userId, priority: TaskPriority.HIGH } }),
    ]);

    return { total, completed, pending, highPriority };
  }

  private parseDueDate(input: string): Date {
    const normalized = input.includes('/') ? input.split('/').reverse().join('-') : input;
    const date = new Date(normalized);
    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException(
        'Invalid due date. Use a valid date from the calendar picker.',
      );
    }
    return date;
  }
}
