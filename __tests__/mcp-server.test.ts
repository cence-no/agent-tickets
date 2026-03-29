import { vi, describe, it, expect, beforeEach } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';
// Import dependencies to mock
import * as TicketService from '../lib/ticket-service';

// Mock Prisma
// We need to mock the module itself
vi.mock('../lib/prisma', () => ({
  prisma: mockDeep(),
}));

// Now import prisma after the mock (or use the mocked version via import)
import { prisma } from '../lib/prisma';

const prismaMock = prisma as any;

describe('TicketService', () => {

  beforeEach(() => {
    mockReset(prismaMock);
  });

  it('should create a ticket', async () => {
    const mockTicket = {
      id: 1,
      title: 'Test Ticket',
      description: 'Test Description',
      priority: 'MEDIUM',
      type: 'STORY',
      status: 'OPEN',
      createdAt: new Date(),
      updatedAt: new Date(),
      parentId: null,
      projectId: null,
      assignee: null,
      estimate: null,
      project: null,
      parent: null,
    };

    prismaMock.ticket.create.mockResolvedValue(mockTicket);

    const result = await TicketService.createTicket({
      title: 'Test Ticket',
      description: 'Test Description',
      priority: 'MEDIUM',
      type: 'STORY',
    });

    expect(result).toEqual(mockTicket);
    expect(prismaMock.ticket.create).toHaveBeenCalledWith({
      data: {
        title: 'Test Ticket',
        description: 'Test Description',
        priority: 'MEDIUM',
        type: 'STORY',
        status: 'OPEN',
        parentId: undefined,
        projectId: undefined,
        assignee: undefined,
        estimate: undefined,
      },
      include: { project: true, parent: { select: { id: true, title: true } } },
    });
  });

  it('should list tickets with filters and pagination', async () => {
    const mockTickets = [
      { id: 1, title: 'T1', priority: 'HIGH', status: 'OPEN' },
      { id: 2, title: 'T2', priority: 'MEDIUM', status: 'OPEN' },
    ];

    prismaMock.ticket.findMany.mockResolvedValue(mockTickets);
    prismaMock.ticket.count.mockResolvedValue(2);

    const result = await TicketService.listTickets({ status: 'OPEN' });

    expect(result.tickets).toEqual(mockTickets);
    expect(result.total).toBe(2);
    expect(result.limit).toBe(50);
    expect(result.offset).toBe(0);
    expect(prismaMock.ticket.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { status: 'OPEN' },
        orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
        take: 50,
        skip: 0,
      })
    );
  });

  it('should list tickets with search and pagination', async () => {
    prismaMock.ticket.findMany.mockResolvedValue([]);
    prismaMock.ticket.count.mockResolvedValue(0);

    await TicketService.listTickets({ search: 'login', limit: 10, offset: 20 });

    expect(prismaMock.ticket.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          OR: [
            { title: { contains: 'login', mode: 'insensitive' } },
            { description: { contains: 'login', mode: 'insensitive' } },
          ],
        },
        take: 10,
        skip: 20,
      })
    );
  });

  it('should search tickets', async () => {
    prismaMock.ticket.findMany.mockResolvedValue([{ id: 1, title: 'Login bug' }]);
    prismaMock.ticket.count.mockResolvedValue(1);

    const result = await TicketService.searchTickets({ query: 'login' });

    expect(result.tickets).toHaveLength(1);
    expect(result.total).toBe(1);
    expect(prismaMock.ticket.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          OR: [
            { title: { contains: 'login', mode: 'insensitive' } },
            { description: { contains: 'login', mode: 'insensitive' } },
          ],
        },
      })
    );
  });

  it('should get ticket details with dependencies', async () => {
    const mockTicket = {
      id: 1,
      title: 'Details',
      comments: [],
      children: [],
      parent: null,
      project: null,
      blocking: [],
      blockedBy: [],
    };
    prismaMock.ticket.findUnique.mockResolvedValue(mockTicket);

    const result = await TicketService.getTicket({ id: 1 });

    expect(result).toEqual(mockTicket);
    expect(prismaMock.ticket.findUnique).toHaveBeenCalledWith({
      where: { id: 1 },
      include: expect.objectContaining({
        comments: expect.objectContaining({ orderBy: { createdAt: 'asc' } }),
        children: expect.any(Object),
        parent: true,
        project: true,
        blocking: expect.any(Object),
        blockedBy: expect.any(Object),
      }),
    });
  });

  it('should update a ticket', async () => {
    const mockTicket = { id: 1, status: 'DONE', project: null };
    prismaMock.ticket.update.mockResolvedValue(mockTicket);

    const result = await TicketService.updateTicket({ id: 1, status: 'DONE' });

    expect(result).toEqual(mockTicket);
    expect(prismaMock.ticket.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { status: 'DONE' },
      include: expect.any(Object),
    });
  });

  it('should bulk update tickets', async () => {
    prismaMock.ticket.updateMany.mockResolvedValue({ count: 3 });

    const result = await TicketService.bulkUpdateTickets({
      ids: [1, 2, 3],
      status: 'DONE',
    });

    expect(result.count).toBe(3);
    expect(prismaMock.ticket.updateMany).toHaveBeenCalledWith({
      where: { id: { in: [1, 2, 3] } },
      data: { status: 'DONE' },
    });
  });

  it('should delete a ticket and clean up relations', async () => {
    prismaMock.ticket.updateMany.mockResolvedValue({ count: 0 });
    prismaMock.comment.deleteMany.mockResolvedValue({ count: 0 });
    prismaMock.ticketDependency.deleteMany.mockResolvedValue({ count: 0 });
    prismaMock.ticket.delete.mockResolvedValue({ id: 1, title: 'Old ticket' });

    const result = await TicketService.deleteTicket({ id: 1 });

    expect(result.id).toBe(1);
    expect(prismaMock.ticket.updateMany).toHaveBeenCalledWith({
      where: { parentId: 1 }, data: { parentId: null },
    });
    expect(prismaMock.comment.deleteMany).toHaveBeenCalledWith({ where: { ticketId: 1 } });
    expect(prismaMock.ticketDependency.deleteMany).toHaveBeenCalledWith({
      where: { OR: [{ ticketId: 1 }, { dependentOnId: 1 }] },
    });
    expect(prismaMock.ticket.delete).toHaveBeenCalledWith({ where: { id: 1 } });
  });

  it('should add a dependency', async () => {
    const mockDep = {
      id: 1,
      ticketId: 2,
      dependentOnId: 1,
      ticket: { id: 2, title: 'Blocked Ticket' },
      dependentOn: { id: 1, title: 'Blocking Ticket' },
    };
    prismaMock.ticketDependency.create.mockResolvedValue(mockDep);

    const result = await TicketService.addDependency({ ticketId: 2, dependentOnId: 1 });

    expect(result).toEqual(mockDep);
    expect(prismaMock.ticketDependency.create).toHaveBeenCalledWith({
      data: { ticketId: 2, dependentOnId: 1 },
      include: expect.any(Object),
    });
  });

  it('should reject a dependency on self', async () => {
    await expect(TicketService.addDependency({ ticketId: 1, dependentOnId: 1 }))
      .rejects.toThrow('A ticket cannot depend on itself');
  });

  it('should remove a dependency', async () => {
    prismaMock.ticketDependency.delete.mockResolvedValue({ id: 1, ticketId: 2, dependentOnId: 1 });

    await TicketService.removeDependency({ ticketId: 2, dependentOnId: 1 });

    expect(prismaMock.ticketDependency.delete).toHaveBeenCalledWith({
      where: { ticketId_dependentOnId: { ticketId: 2, dependentOnId: 1 } },
    });
  });

  it('should return stats for all tickets', async () => {
    prismaMock.ticket.groupBy
      .mockResolvedValueOnce([{ status: 'OPEN', _count: { id: 5 } }, { status: 'DONE', _count: { id: 3 } }])
      .mockResolvedValueOnce([{ type: 'STORY', _count: { id: 6 } }])
      .mockResolvedValueOnce([{ priority: 'HIGH', _count: { id: 2 } }]);
    prismaMock.ticket.count.mockResolvedValue(8);
    prismaMock.ticketDependency.count.mockResolvedValue(1);

    const result = await TicketService.getStats({});

    expect(result.total).toBe(8);
    expect(result.byStatus).toEqual({ OPEN: 5, DONE: 3 });
    expect(result.byType).toEqual({ STORY: 6 });
    expect(result.openBlockers).toBe(1);
  });

  it('should list comments for a ticket', async () => {
    const mockComments = [
      { id: 1, content: 'First comment', author: 'Agent', ticketId: 1, createdAt: new Date() },
    ];
    prismaMock.comment.findMany.mockResolvedValue(mockComments);

    const result = await TicketService.listComments({ ticketId: 1 });

    expect(result).toEqual(mockComments);
    expect(prismaMock.comment.findMany).toHaveBeenCalledWith({
      where: { ticketId: 1 },
      orderBy: { createdAt: 'asc' },
    });
  });
});
