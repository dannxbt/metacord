import { currentProfile } from "@/lib/current-profile";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function DELETE(
    req: Request,
    { params }: { params: Promise<{ memberId: string }> }
) {
    try {
        const resolvedParams = await params;
        const profile = await currentProfile();
        const { searchParams } = new URL(req.url); // get query params

        const serverId = searchParams.get("serverId");

        if (!profile) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        if (!serverId) {
            return new NextResponse("Server ID Missing", { status: 400 });
        }

        if (!resolvedParams.memberId) {
            return new NextResponse("Member ID Missing", { status: 400 });
        }

        const server = await db.server.update({
            where: {
                id: serverId,
                profileId: profile.id,
            },
            data: {
                members: {
                    deleteMany: {
                        id: resolvedParams.memberId,
                        profileId: {
                            not: profile.id // make sure that whoever who is deleting is not deleting themself
                        }
                    }
                }
            },
            include: {
                members: {
                    include: {
                        profile: true
                    },
                    orderBy: {
                        role: "asc",
                    }
                },
            },
        });
        
        return NextResponse.json(server);
    } catch (error) {
        console.log("[MEMBERS_ID_DELETE]", error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}

export async function PATCH(
    req: Request,
    { params }: { params: Promise<{ memberId: string }> }
) {
    try {
        const resolvedParams = await params;
        const profile = await currentProfile();
        const { searchParams } = new URL(req.url); // get query params
        const { role } = await req.json(); // get body params

        const serverId = searchParams.get("serverId");

        if (!profile) {
            return new NextResponse("Unauthorized", { status: 401 });
        }
        
        if (!serverId) {
            return new NextResponse("Server ID Missing", { status: 400 });
        }

        if (!resolvedParams.memberId) {
            return new NextResponse("Member ID Missing", { status: 400 });
        }

        const server = await db.server.update({
            where: {
                id: serverId,
                profileId: profile.id,
            },
            data: {
                members: {
                    update: {
                        where: {
                            id: resolvedParams.memberId,
                            profileId: {
                                not: profile.id // make sure that whoever who is updating is not updating themself
                            }
                        },
                        data: {
                            role
                        }
                    }
                }
            },
            include: {
                members: {
                    include: {
                        profile: true,
                    },
                    orderBy: {
                        role: "asc",
                    }
                }
            }
        })

        return NextResponse.json(server);
    } catch (error) {
        console.log("[MEMBERS_ID_PATCH]", error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}