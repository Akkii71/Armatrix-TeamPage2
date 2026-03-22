import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const teamMembers = await prisma.teamMember.findMany();
    return NextResponse.json(teamMembers);
  } catch (error) {
    console.error("Error fetching team members:", error);
    return NextResponse.json({ error: "Failed to fetch team members" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();

    if (body.adminSecret !== process.env.ADMIN_SECRET) {
      return NextResponse.json({ error: "Unauthorized: Invalid Admin Password" }, { status: 401 });
    }

    const newMember = await prisma.teamMember.create({
      data: {
        name: body.name,
        ini: body.ini,
        role: body.role,
        bio: body.bio,
        tags: body.tags,
        li: body.li
      }
    });
    return NextResponse.json(newMember, { status: 201 });
  } catch (error) {
    console.error("Error adding team member:", error);
    return NextResponse.json({ error: "Failed to add team member" }, { status: 500 });
  }
}
