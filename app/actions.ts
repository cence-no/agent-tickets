'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function createProject(formData: FormData) {
    const name = formData.get('name') as string;
    const key = formData.get('key') as string;
    const description = formData.get('description') as string;

    if (!name || !key) return;

    await prisma.project.create({
        data: {
            name,
            key: key.toUpperCase(),
            description,
        },
    });

    revalidatePath('/');
}

export async function createTicket(formData: FormData) {
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const priority = (formData.get('priority') as string) || 'MEDIUM';
    const type = (formData.get('type') as string) || 'STORY';
    const parentId = formData.get('parentId') ? Number(formData.get('parentId')) : null;
    const projectId = formData.get('projectId') ? Number(formData.get('projectId')) : null;

    if (!title) return;

    await prisma.ticket.create({
        data: {
            title,
            description,
            priority,
            type,
            parentId,
            projectId,
            status: 'OPEN',
        },
    });

    revalidatePath('/');
    if (projectId) revalidatePath(`/project/${projectId}`);
    if (parentId) revalidatePath(`/ticket/${parentId}`);
}

export async function updateTicketDetails(ticketId: number, formData: FormData) {
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const priority = (formData.get('priority') as string) || 'MEDIUM';
    const type = (formData.get('type') as string) || 'STORY';
    const status = (formData.get('status') as string) || 'OPEN';
    const assignee = formData.get('assignee') as string;
    const projectId = formData.get('projectId') ? Number(formData.get('projectId')) : null;
    const parentId = formData.get('parentId') ? Number(formData.get('parentId')) : null;

    await prisma.ticket.update({
        where: { id: ticketId },
        data: {
            title,
            description,
            priority,
            type,
            status,
            assignee,
            projectId,
            parentId,
        },
    });

    revalidatePath(`/ticket/${ticketId}`);
    if (projectId) revalidatePath(`/project/${projectId}`);
    redirect(`/ticket/${ticketId}`);
}

export async function updateRefinementStatus(ticketId: number, refinementStatus: string) {
  await prisma.ticket.update({
    where: { id: ticketId },
    data: { refinementStatus },
  });
  revalidatePath(`/ticket/${ticketId}`);
  revalidatePath(`/project/${ticketId}`);
  revalidatePath('/');
}

export async function addComment(formData: FormData) {
    const ticketId = Number(formData.get('ticketId'));
    const content = formData.get('content') as string;

    if (!ticketId || !content) return;

    await prisma.comment.create({
        data: {
            ticketId,
            content,
            author: 'User',
        },
    });

    revalidatePath(`/ticket/${ticketId}`);
}

export async function updateStatus(ticketId: number, status: string) {
    const ticket = await prisma.ticket.update({
        where: { id: ticketId },
        data: { status },
        select: { projectId: true },
    });
    revalidatePath(`/ticket/${ticketId}`);
    if (ticket.projectId) revalidatePath(`/project/${ticket.projectId}`);
    revalidatePath('/');
}

export async function updateStoryDetails(id: number, data: { rank?: number; estimate?: number | null }) {
    await prisma.ticket.update({
        where: { id },
        data,
    });
    revalidatePath('/stories');
}

export async function addReflection(formData: FormData) {
    const content = formData.get('content') as string;
    const projectId = formData.get('projectId') ? Number(formData.get('projectId')) : null;

    if (!content) return;

    await prisma.reflection.create({
        data: {
            content,
            author: 'Human',
            projectId,
        },
    });

    revalidatePath('/refine');
}

export async function deleteReflection(formData: FormData) {
    const id = Number(formData.get('id'));
    if (!id) return;
    
    await prisma.reflection.delete({
        where: { id },
    });
    revalidatePath('/refine');
}

export async function promoteReflection(formData: FormData) {
    const id = Number(formData.get('id'));
    if (!id) return;
    
    const reflection = await prisma.reflection.findUnique({ where: { id } });
    if (!reflection) return;

    const title = reflection.content.split('\n')[0].substring(0, 50) || 'New Idea';

    const ticket = await prisma.ticket.create({
        data: {
            title,
            description: reflection.content,
            type: 'IDEA',
            priority: 'MEDIUM',
            status: 'OPEN',
            refinementStatus: 'RAW_IDEA',
            projectId: reflection.projectId,
        },
    });

    await prisma.reflection.update({
        where: { id },
        data: { ticketId: ticket.id },
    });

    revalidatePath('/refine');
}
