import { ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/core/database/prisma.service';
import { CreateAdminDto } from './dto/create.admin.dto';
import * as bcrypt from "bcrypt"
import { Role, Status } from '@prisma/client';

@Injectable()
export class UsersService {
    constructor(private prisma: PrismaService) { }

    async getProfile(currentUser: { id: number }) {
        const user = await this.prisma.user.findUnique({
            where: { id: currentUser.id },
            select: {
                id: true,
                first_name: true,
                last_name: true,
                email: true,
                phone: true,
                photo: true,
                role: true,
                status: true,
            }
        })

        return {
            success: true,
            data: user && {
                ...user,
                fullname: `${user.first_name} ${user.last_name}`,
                name: `${user.first_name} ${user.last_name}`,
                status: "CENTER",
                branchId: 1,
                remainingDays: 365,
            }
        }
    }

    getAdminLabels() {
        return {
            success: true,
            data: [
                { labelName: "DASHBOARD" },
                { labelName: "TEACHERS" },
                { labelName: "STUDENTS" },
                { labelName: "GROUPS" },
                { labelName: "MANAGEMENT" },
            ]
        }
    }

    async getAllAdmins(){
        const admins = await this.prisma.user.findMany({
            where:{
                status:Status.active,
                role: Role.ADMIN
            },
            select:{
                id:true,
                first_name:true,
                last_name:true,
                email:true,
                phone:true,
                photo:true,
                role:true,

            }
        })

        return {
            success:true,
            data:admins
        }
    }

    async createAdmin(payload : CreateAdminDto) {
        const adminExists = await this.prisma.user.findFirst({
            where:{
                OR:[
                    {phone:payload.phone},
                    {email:payload.email}
                ]
                
            }
        })

        if(adminExists) throw new ConflictException()

        const hashPass = await bcrypt.hash(payload.password,10)

        await this.prisma.user.create({
            data:{
                ...payload,
                role:Role.ADMIN,
                password:hashPass
            }
        })

        return {
            success:true,
            message:"create admin successfully"
        }
    }

}
